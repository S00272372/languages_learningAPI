import { describe, it, expect, afterAll } from "vitest";
import request from "supertest";
import app from "../../src/app";
import { UserModel } from "../../src/models/user.model";

const email = `auth.test.${Date.now()}@example.com`;
const password = "a long test password";
let token: string;

describe("Auth API", () => {
    afterAll(async () => {
        await UserModel.deleteOne({ email });
    });

    it("POST /api/auth/register should create a user and not return the hash", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({ name: "Auth Test", email, password });

        expect(response.status).toBe(201);
        expect(response.body.email).toBe(email);
        expect(response.body.passwordHash).toBeUndefined();
    });

    it("POST /api/auth/register should return 409 for an email that already exists", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({ name: "Auth Test", email, password });

        expect(response.status).toBe(409);
        expect(response.body.message).toBe("User already exists");
    });

    it("POST /api/auth/register should reject invalid data", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({ name: "", email: "not-an-email", password: "123" });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe("Validation failed");
    });

    it("POST /api/auth/login should return a token", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({ email, password });

        expect(response.status).toBe(200);
        expect(typeof response.body.token).toBe("string");

        token = response.body.token;
    });

    it("POST /api/auth/login should return 401 for a wrong password", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({ email, password: "wrong password" });

        expect(response.status).toBe(401);
        expect(response.body.message).toBe("Invalid email or password");
    });

    it("POST /api/auth/login should give the same 401 for an unknown email", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({ email: "nobody@example.com", password });

        expect(response.status).toBe(401);
        expect(response.body.message).toBe("Invalid email or password");
    });

    it("GET /api/auth/me should return the user with a valid token", async () => {
        const response = await request(app)
            .get("/api/auth/me")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.email).toBe(email);
    });

    it("GET /api/auth/me should return 401 without a token", async () => {
        const response = await request(app)
            .get("/api/auth/me");

        expect(response.status).toBe(401);
        expect(response.body.message).toBe("Missing or invalid Authorization header");
    });

    it("GET /api/auth/me should return 401 for a bad token", async () => {
        const response = await request(app)
            .get("/api/auth/me")
            .set("Authorization", "Bearer not.a.real.token");

        expect(response.status).toBe(401);
        expect(response.body.message).toBe("Invalid or expired token");
    });

    it("POST /api/courses should return 401 without a token", async () => {
        const response = await request(app)
            .post("/api/courses")
            .send({
                title: "No Token Course",
                description: "This course should never be created.",
                language: "German",
                level: "A1"
            });

        expect(response.status).toBe(401);
    });

    it("DELETE /api/lessons/:id should return 401 without a token", async () => {
        const response = await request(app)
            .delete("/api/lessons/000000000000000000000000");

        expect(response.status).toBe(401);
    });
});
