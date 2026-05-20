import * as service from "./auth.service.js";

const signup = async (req, res) => {
  try {
    const data = await service.signup(req.body);
    res.status(201).json(data);
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

const login = async (req, res) => {
  try {
    const data = await service.login(req.body);
    res.status(200).json(data);
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message,
    });
  }
}

export { signup, login };