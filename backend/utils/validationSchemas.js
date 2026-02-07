import { z } from "zod";

const loginSchema = z.object({
    body: z.object({
        email: z.string().email(),
        password: z.string().min(6),
    }),
});

const registerSchema = z.object({
    body: z.object({
        email: z.string().email(),
        password: z.string().min(6),
        name: z.string().min(2),
        role: z.enum(["ADMIN", "CANDIDATE"]).optional(),
    }),
});

const jobSchema = z.object({
    body: z.object({
        title: z.string().min(3),
        description: z.string().min(10),
        company: z.string().min(2),
        location: z.string().min(2),
        salary: z.string().optional(),
        type: z.string().optional(),
    }),
});

export { loginSchema, registerSchema, jobSchema };
