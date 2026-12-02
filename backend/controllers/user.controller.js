const { RegisterUser, LoginUser, forgot, reset } = require("../services/user.service");

const signup = async (req, res) => {
    const result = await RegisterUser(req.body);

    return res.status(201).json({
        success: true,
        data: result
    });
};

const login = async (req, res) => {
    const result = await LoginUser(
        req.body.email,
        req.body.password
    );

    return res.status(200).json({
        success: true,
        data: result
    });
};

const forgetting = async (req, res) => {
    const result = await forgot(req.body.email);

    return res.status(200).json({
        success: true,
        data: result
    });
};

const reseting = async (req, res) => {
    const result = await reset(
        req.body.newPassword,
        req.params.token
    );

    return res.status(200).json({
        success: true,
        data: result
    });
};


module.exports={
    signup,
    login,
    forgetting,
    reseting
}