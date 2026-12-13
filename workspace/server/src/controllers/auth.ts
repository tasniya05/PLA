import jwt from "jsonwebtoken";
import { prisma } from "../prisma.js";
import bcrypt from "bcryptjs";

export const registerUser = async (email: string, password: string) => {
    let passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
        data: {
            email,
            password: passwordHash,
            role: "user",
        },
    });
    return user;
}

export const loginUser = async (email: string, password: string) => {
    const user = await prisma.user.findUnique({
        where: {
            email,
        },
    });
    if (!user) {
        throw new Error("User not found");
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
        throw new Error("Invalid password");
    }
    return {
        token: jwt.sign({ userId: user.id }, process.env.JWT_SECRET as string, { expiresIn: "1d" }),
        user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,  // TODO: add role to user
        },
    };
}