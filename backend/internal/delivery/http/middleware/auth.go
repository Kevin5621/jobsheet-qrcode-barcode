package middleware

import (
	"strings"

	"github.com/gin-gonic/gin"

	"github.com/salesview/detect-qr/pkg/jwtutil"
	"github.com/salesview/detect-qr/pkg/response"
)

const contextKeyUserID = "userID"
const contextKeyEmail  = "email"
const contextKeyRole   = "role"

// Auth validates the Bearer token in the Authorization header.
func Auth(jwtMgr *jwtutil.Manager) gin.HandlerFunc {
	return func(c *gin.Context) {
		header := c.GetHeader("Authorization")
		if header == "" || !strings.HasPrefix(header, "Bearer ") {
			response.Unauthorized(c, "missing or malformed authorization header")
			c.Abort()
			return
		}

		tokenStr := strings.TrimPrefix(header, "Bearer ")
		claims, err := jwtMgr.Validate(tokenStr)
		if err != nil {
			response.Unauthorized(c, "invalid or expired token")
			c.Abort()
			return
		}

		c.Set(contextKeyUserID, claims.UserID)
		c.Set(contextKeyEmail, claims.Email)
		c.Set(contextKeyRole, claims.Role)
		c.Next()
	}
}

// OptionalAuth extracts claims when a token is present but does not abort on absence.
func OptionalAuth(jwtMgr *jwtutil.Manager) gin.HandlerFunc {
	return func(c *gin.Context) {
		header := c.GetHeader("Authorization")
		if strings.HasPrefix(header, "Bearer ") {
			tokenStr := strings.TrimPrefix(header, "Bearer ")
			if claims, err := jwtMgr.Validate(tokenStr); err == nil {
				c.Set(contextKeyUserID, claims.UserID)
				c.Set(contextKeyEmail, claims.Email)
				c.Set(contextKeyRole, claims.Role)
			}
		}
		c.Next()
	}
}

// GetUserID retrieves the authenticated user's UUID string from the context.
func GetUserID(c *gin.Context) (string, bool) {
	v, ok := c.Get(contextKeyUserID)
	if !ok {
		return "", false
	}
	s, ok := v.(string)
	return s, ok
}
