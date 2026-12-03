const {
    RegisterUser,
    LoginUser,
    RefreshSession,
    GetMe,
    LogoutUser,
    UpdateInterests,
    forgot,
    reset
} = require("../services/user.service");
const { asyncHandler } = require("../config/env");

const signup = asyncHandler(async (req, res) => {
    const result = await RegisterUser(req.body);

    return res.status(201).json({
        success: true,
        data: result
    });
});

const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};
    const result = await LoginUser(email, password);

    return res.status(200).json({
        success: true,
        data: result
    });
});

const refresh = asyncHandler(async (req, res) => {
    const { refreshToken } = req.body || {};
    const result = await RefreshSession(refreshToken);

    return res.status(200).json({
        success: true,
        data: result
    });
});

const me = asyncHandler(async (req, res) => {
    const user = await GetMe(req.user.id);

    return res.status(200).json({
        success: true,
        data: { user }
    });
});

const logout = asyncHandler(async (req, res) => {
    const result = await LogoutUser(req.user.id);

    return res.status(200).json({
        success: true,
        data: result
    });
});

const updateMyInterests = asyncHandler(async (req, res) => {
    const user = await UpdateInterests(req.user.id, req.body?.interests);

    return res.status(200).json({
        success: true,
        data: { user }
    });
});

const forgetting = asyncHandler(async (req, res) => {
    const { email } = req.body || {};
    const result = await forgot(email);

    return res.status(200).json({
        success: true,
        data: result
    });
});

const reseting = asyncHandler(async (req, res) => {
    const { newPassword } = req.body || {};
    const result = await reset(newPassword, req.params.token);

    return res.status(200).json({
        success: true,
        data: result
    });
});

module.exports = {
    signup,
    login,
    refresh,
    me,
    logout,
    updateMyInterests,
    forgetting,
    reseting
};
