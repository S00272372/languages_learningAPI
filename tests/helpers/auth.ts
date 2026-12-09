import request from "supertest";
import app from "../../src/app";
import { UserModel } from "../../src/models/user.model";

//every test file makes its own user, so files running at the same time do not clash
export const createTestUser = async (): Promise<{ email: string; token: string }> => {
    const email = `test.${Date.now()}.${Math.random().toString(36).slice(2)}@example.com`;
    const password = "a long test password";

    await request(app)
        .post("/api/auth/register")
        .send({ name: "Test User", email, password });

    const response = await request(app)
        .post("/api/auth/login")
        .send({ email, password });

    return { email, token: response.body.token };
};

export const removeTestUser = async (email: string): Promise<void> => {
    await UserModel.deleteOne({ email });
};
