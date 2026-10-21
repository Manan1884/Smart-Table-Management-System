const authService = require('../services/auth/auth.service');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  success(res, req.requestId, 'Restaurant and manager registered', {
    user: authService.publicUser(result.user),
    accessToken: result.accessToken,
    refreshToken: result.refreshToken
  }, 201);
});

exports.login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  success(res, req.requestId, 'Logged in successfully', {
    user: authService.publicUser(result.user),
    accessToken: result.accessToken,
    refreshToken: result.refreshToken
  });
});

exports.refresh = asyncHandler(async (req, res) => {
  const result = await authService.refresh(req.body.refreshToken);
  success(res, req.requestId, 'Session refreshed', {
    user: authService.publicUser(result.user),
    accessToken: result.accessToken,
    refreshToken: result.refreshToken
  });
});

exports.logout = asyncHandler(async (req, res) => {
  await authService.logout(req.user);
  success(res, req.requestId, 'Logged out successfully', null);
});

exports.me = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Current user', { user: authService.publicUser(req.user) }));
