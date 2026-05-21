package usecase

import (
	"context"
	"errors"
	"net/url"

	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"

	"github.com/salesview/detect-qr/internal/domain"
	"github.com/salesview/detect-qr/internal/repository"
	"github.com/salesview/detect-qr/pkg/jwtutil"
)

var (
	ErrEmailTaken    = errors.New("email already registered")
	ErrInvalidCreds  = errors.New("invalid email or password")
	ErrUserNotFound  = errors.New("user not found")
	ErrInvalidURL    = errors.New("invalid URL provided")
)

// AuthUsecase handles user registration and login.
type AuthUsecase struct {
	userRepo repository.UserRepository
	jwt      *jwtutil.Manager
}

// NewAuthUsecase creates an AuthUsecase with its dependencies.
func NewAuthUsecase(userRepo repository.UserRepository, jwt *jwtutil.Manager) *AuthUsecase {
	return &AuthUsecase{userRepo: userRepo, jwt: jwt}
}

// Register validates the request, hashes the password, persists the user, and
// returns a signed JWT together with the created user record.
func (uc *AuthUsecase) Register(ctx context.Context, req *domain.RegisterRequest) (*domain.AuthResponse, error) {
	if !isValidEmail(req.Email) {
		return nil, errors.New("invalid email format")
	}

	existing, err := uc.userRepo.FindByEmail(ctx, req.Email)
	if err != nil {
		return nil, err
	}
	if existing != nil {
		return nil, ErrEmailTaken
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, err
	}

	user := &domain.User{
		Name:         req.Name,
		Email:        req.Email,
		PasswordHash: string(hash),
		Role:         "user",
	}

	if err = uc.userRepo.Create(ctx, user); err != nil {
		return nil, err
	}

	token, err := uc.jwt.Generate(user.ID.String(), user.Email, user.Role)
	if err != nil {
		return nil, err
	}

	return &domain.AuthResponse{Token: token, User: user}, nil
}

// Login verifies credentials and returns a signed JWT.
func (uc *AuthUsecase) Login(ctx context.Context, req *domain.LoginRequest) (*domain.AuthResponse, error) {
	user, err := uc.userRepo.FindByEmail(ctx, req.Email)
	if err != nil {
		return nil, err
	}
	if user == nil {
		return nil, ErrInvalidCreds
	}

	if err = bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(req.Password)); err != nil {
		return nil, ErrInvalidCreds
	}

	if !user.IsActive {
		return nil, errors.New("account is deactivated")
	}

	token, err := uc.jwt.Generate(user.ID.String(), user.Email, user.Role)
	if err != nil {
		return nil, err
	}

	return &domain.AuthResponse{Token: token, User: user}, nil
}

// GetProfile retrieves a user by their UUID.
func (uc *AuthUsecase) GetProfile(ctx context.Context, id string) (*domain.User, error) {
	uid, err := uuid.Parse(id)
	if err != nil {
		return nil, ErrUserNotFound
	}
	user, err := uc.userRepo.FindByID(ctx, uid)
	if err != nil {
		return nil, err
	}
	if user == nil {
		return nil, ErrUserNotFound
	}
	return user, nil
}

// isValidEmail performs a minimal validation without importing net/mail
// to keep the package lightweight; Gin's binding:"email" covers the rest.
func isValidEmail(email string) bool {
	_, err := url.ParseRequestURI("mailto:" + email)
	return err == nil && len(email) > 3
}
