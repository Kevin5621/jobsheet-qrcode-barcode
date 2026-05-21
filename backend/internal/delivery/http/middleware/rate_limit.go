package middleware

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/ulule/limiter/v3"
	gin_limiter "github.com/ulule/limiter/v3/drivers/middleware/gin"
	"github.com/ulule/limiter/v3/drivers/store/memory"
)

// RateLimit returns a Gin middleware that allows at most `rate` requests
// per `period` per IP address.
func RateLimit(rate int64, period time.Duration) gin.HandlerFunc {
	r := limiter.Rate{
		Limit:  rate,
		Period: period,
	}
	store := memory.NewStore()
	instance := limiter.New(store, r)
	mw := gin_limiter.NewMiddleware(instance, gin_limiter.WithLimitReachedHandler(func(c *gin.Context) {
		c.JSON(http.StatusTooManyRequests, gin.H{
			"success": false,
			"error":   "rate limit exceeded",
		})
		c.Abort()
	}))
	return mw
}
