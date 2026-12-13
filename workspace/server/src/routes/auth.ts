import express from "express";
import { registerUser, loginUser } from "../controllers/auth.js";
import { count, count, error } from "node:console";

export const authRouter = express.Router();

authRouter.post("/register", async (req, res) => {
    const { email, password } = req.body;
    try{
    const user = await registerUser(email, password);
    res.json({ message: "User registered successfully" });
    }
    catch{
        res.json({ message: "user registration failed" });
    }
});
authRouter.post("/login", async(req,res) => {
    const { email, password } = req.body;
    try{
    const user = await loginUser(email, password);
    res.json({ message: "User logged in successfully" });}
    catch{
        res.json({ message: "user login failed", error: 500});
    }
});

