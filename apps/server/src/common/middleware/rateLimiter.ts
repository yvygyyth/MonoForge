import type { Request, Response, NextFunction } from "express";
import { rateLimit, ipKeyGenerator } from "express-rate-limit";
import { StatusCodes } from "http-status-codes";
import { ServiceResponse } from "@/common/models/serviceResponse";

import { env } from "@/common/utils/envConfig";

const developmentRateLimiter = rateLimit({
	legacyHeaders: true,
	limit: env.COMMON_RATE_LIMIT_MAX_REQUESTS,
	standardHeaders: true,
	windowMs: env.COMMON_RATE_LIMIT_WINDOW_MS,
	keyGenerator: (req: Request) => ipKeyGenerator(req.ip || "unknown"),
	handler: (req: Request, res: Response) => {
		const serviceResponse = ServiceResponse.failure(
			"请求过于频繁，请稍后再试",
			null,
			StatusCodes.TOO_MANY_REQUESTS
		);
		res.status(StatusCodes.TOO_MANY_REQUESTS).json(serviceResponse);
	},
});

// 只在开发环境启用限流
const rateLimiter = (req: Request, res: Response, next: NextFunction) => {
	if (env.isDevelopment) {
		return developmentRateLimiter(req, res, next);
	}
	next();
};

export default rateLimiter;
