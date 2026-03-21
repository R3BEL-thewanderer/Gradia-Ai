/**
 * GRADIA - Authentication Controller
 * 
 * Handles user registration, login, Google OAuth, and profile management
 */

const User = require('../models/User');
const { generateAccessToken, generateTokenPair, verifyToken } = require('../utils/jwt');
const { validationResult } = require('express-validator');

/**
 * Register a new user
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
    try {
        // Check validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                error: 'Validation failed',
                code: 'VALIDATION_ERROR',
                errors: errors.array()
            });
        }

        const { email, password, name } = req.body;

        // Check if user already exists
        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            return res.status(400).json({
                success: false,
                error: 'An account with this email already exists',
                code: 'EMAIL_EXISTS'
            });
        }

        // Create new user
        const user = new User({
            email,
            password,
            name,
            subscription: {
                plan: 'free',
                status: 'active'
            }
        });

        await user.save();

        // Generate token
        const token = generateAccessToken(user);

        // Return user data (without password)
        res.status(201).json({
            success: true,
            message: 'Account created successfully',
            data: {
                user: user.toPublicJSON(),
                token
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Login user
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                error: 'Validation failed',
                code: 'VALIDATION_ERROR',
                errors: errors.array()
            });
        }

        const { email, password } = req.body;

        // Find user with password field
        const user = await User.findByEmail(email).select('+password');

        if (!user) {
            return res.status(401).json({
                success: false,
                error: 'Invalid email or password',
                code: 'INVALID_CREDENTIALS'
            });
        }

        // Check if user has a password (might be Google OAuth user)
        if (!user.password) {
            return res.status(401).json({
                success: false,
                error: 'This account uses Google sign-in. Please login with Google.',
                code: 'GOOGLE_ACCOUNT'
            });
        }

        // Verify password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                error: 'Invalid email or password',
                code: 'INVALID_CREDENTIALS'
            });
        }

        // Update last login
        user.lastLoginAt = new Date();
        await user.save();

        // Generate token
        const token = generateAccessToken(user);

        res.json({
            success: true,
            message: 'Login successful',
            data: {
                user: user.toPublicJSON(),
                token
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Google OAuth login/register
 * POST /api/auth/google
 * 
 * Handles both:
 * 1. Authorization code exchange (from frontend OAuth flow)
 * 2. Direct Google user data (for testing)
 */
const googleAuth = async (req, res, next) => {
    try {
        const { code, googleId, email, name, profilePicture } = req.body;

        let userData = { googleId, email, name, profilePicture };

        // If code is provided, exchange it for tokens and user info
        if (code) {
            try {
                // Exchange code for tokens
                const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: new URLSearchParams({
                        code,
                        client_id: process.env.GOOGLE_CLIENT_ID,
                        client_secret: process.env.GOOGLE_CLIENT_SECRET,
                        redirect_uri: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/auth/google/callback',
                        grant_type: 'authorization_code',
                    }),
                });

                const tokenData = await tokenResponse.json();

                if (tokenData.error) {
                    console.error('Google token error:', tokenData);
                    return res.status(400).json({
                        success: false,
                        error: tokenData.error_description || 'Failed to exchange code',
                        code: 'GOOGLE_TOKEN_ERROR'
                    });
                }

                // Get user info from Google
                const userResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
                    headers: { Authorization: `Bearer ${tokenData.access_token}` },
                });

                const googleUser = await userResponse.json();

                userData = {
                    googleId: googleUser.id,
                    email: googleUser.email,
                    name: googleUser.name,
                    profilePicture: googleUser.picture,
                };
            } catch (err) {
                console.error('Google OAuth exchange error:', err);
                return res.status(500).json({
                    success: false,
                    error: 'Failed to communicate with Google',
                    code: 'GOOGLE_API_ERROR'
                });
            }
        }

        if (!userData.googleId || !userData.email) {
            return res.status(400).json({
                success: false,
                error: 'Google ID and email are required',
                code: 'MISSING_GOOGLE_DATA'
            });
        }

        // Check if user exists by Google ID
        let user = await User.findByGoogleId(userData.googleId);

        if (user) {
            // Existing Google user - login
            user.lastLoginAt = new Date();
            await user.save();
        } else {
            // Check if email exists (user might have registered with email)
            user = await User.findByEmail(userData.email);

            if (user) {
                // Link Google account to existing email account
                if (user.googleId && user.googleId !== userData.googleId) {
                    return res.status(400).json({
                        success: false,
                        error: 'This email is already linked to a different Google account',
                        code: 'GOOGLE_ACCOUNT_MISMATCH'
                    });
                }

                user.googleId = userData.googleId;
                if (userData.profilePicture && !user.profilePicture) {
                    user.profilePicture = userData.profilePicture;
                }
                user.lastLoginAt = new Date();
                await user.save();
            } else {
                // New user - register
                user = new User({
                    googleId: userData.googleId,
                    email: userData.email,
                    name: userData.name || userData.email.split('@')[0],
                    profilePicture: userData.profilePicture,
                    subscription: {
                        plan: 'free',
                        status: 'active'
                    }
                });
                await user.save();
            }
        }

        // Generate token
        const token = generateAccessToken(user);

        res.json({
            success: true,
            message: user.createdAt === user.updatedAt ? 'Account created successfully' : 'Login successful',
            data: {
                user: user.toPublicJSON(),
                token,
                isNewUser: !user.onboardingCompleted
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get current user profile
 * GET /api/auth/me
 */
const getCurrentUser = async (req, res, next) => {
    try {
        res.json({
            success: true,
            data: {
                user: req.user.toPublicJSON()
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update user profile
 * PUT /api/auth/profile
 */
const updateProfile = async (req, res, next) => {
    try {
        const { name, educationLevel, goals } = req.body;
        const user = req.user;

        // Update fields if provided
        if (req.body.name) user.name = req.body.name;
        if (req.body.educationLevel) user.educationLevel = req.body.educationLevel;
        if (req.body.goals) user.goals = req.body.goals;
        if (req.body.gender) user.gender = req.body.gender;
        if (req.body.timezone) user.timezone = req.body.timezone;

        await user.save();

        res.json({
            success: true,
            message: 'Profile updated successfully',
            data: {
                user: user.toPublicJSON()
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Complete onboarding
 * POST /api/auth/onboarding
 */
const completeOnboarding = async (req, res, next) => {
    try {
        const { educationLevel, goals, selectedCourses } = req.body;
        const user = req.user;

        // Update profile
        if (educationLevel) user.educationLevel = educationLevel;
        if (goals) user.goals = goals;

        // Mark onboarding as complete
        user.onboardingCompleted = true;
        user.onboardingStep = 4;

        await user.save();

        res.json({
            success: true,
            message: 'Onboarding completed successfully',
            data: {
                user: user.toPublicJSON(),
                redirectTo: '/dashboard'
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update onboarding step
 * PATCH /api/auth/onboarding/step
 */
const updateOnboardingStep = async (req, res, next) => {
    try {
        const { step, data } = req.body;
        const user = req.user;

        // Validate step
        if (step < 1 || step > 4) {
            return res.status(400).json({
                success: false,
                error: 'Invalid onboarding step',
                code: 'INVALID_STEP'
            });
        }

        // Update user data based on step
        switch (step) {
            case 1: // Profile
                if (data.name) user.name = data.name;
                if (data.educationLevel) user.educationLevel = data.educationLevel;
                break;
            case 2: // Goals
                if (data.goals) user.goals = data.goals;
                break;
            case 3: // Courses
                // Courses created separately via course API
                break;
            case 4: // Complete
                user.onboardingCompleted = true;
                break;
        }

        user.onboardingStep = step;
        await user.save();

        res.json({
            success: true,
            message: `Step ${step} completed`,
            data: {
                user: user.toPublicJSON(),
                nextStep: step < 4 ? step + 1 : null
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Refresh access token
 * POST /api/auth/refresh
 */
const refreshToken = async (req, res, next) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(400).json({
                success: false,
                error: 'Refresh token is required',
                code: 'MISSING_TOKEN'
            });
        }

        // Verify refresh token
        const decoded = verifyToken(refreshToken);

        if (decoded.type !== 'refresh') {
            return res.status(401).json({
                success: false,
                error: 'Invalid refresh token',
                code: 'INVALID_TOKEN'
            });
        }

        // Find user
        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({
                success: false,
                error: 'User not found',
                code: 'USER_NOT_FOUND'
            });
        }

        // Generate new tokens
        const tokens = generateTokenPair(user);

        res.json({
            success: true,
            data: {
                ...tokens
            }
        });
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                error: 'Refresh token expired. Please login again.',
                code: 'TOKEN_EXPIRED'
            });
        }
        next(error);
    }
};

/**
 * Logout (client-side token removal, but we can track it here)
 * POST /api/auth/logout
 */
const logout = async (req, res) => {
    // In a stateless JWT setup, logout is primarily handled client-side
    // Here we can log the action or invalidate refresh tokens if stored
    res.json({
        success: true,
        message: 'Logged out successfully'
    });
};

module.exports = {
    register,
    login,
    googleAuth,
    getCurrentUser,
    updateProfile,
    completeOnboarding,
    updateOnboardingStep,
    refreshToken,
    logout
};
