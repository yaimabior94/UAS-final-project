import { z } from 'zod';

export const registerSchema = z.object({
    body: z.object({
        username: z.string({
            required_error: "Username is required",
        }).min(3, "Username must be at least 3 characters"),
        password: z.string({
            required_error: "Password is required",
        }).min(6, "Password must be at least 6 characters"),
        role: z.enum(['admin', 'member'], {
            required_error: "Role is required",
        }),
    }),
});

export const loginSchema = z.object({
    body: z.object({
        username: z.string({
            required_error: "Username is required",
        }),
        password: z.string({
            required_error: "Password is required",
        }),
    }),
});

export const jobSchema = z.object({
    body: z.object({
        title: z.string({
            required_error: "Position title is required",
        }).min(3, "Title too short"),
        company: z.string({
            required_error: "Company name is required",
        }),
        location: z.string().optional(),
        type: z.enum(['Full-time', 'Part-time', 'Contract', 'Freelance', 'Remote']).default('Full-time'),
        description: z.string({
            required_error: "Job description is required",
        }).min(10, "Description should be more detailed"),
        salary: z.string().optional(),
        category: z.string().default('General'),
    }),
});

export const applicationSchema = z.object({
    body: z.object({
        jobId: z.string({
            required_error: "Job ID is required",
        }),
        coverLetter: z.string({
            required_error: "Cover letter is required",
        }).min(20, "Please provide a more substantial cover letter"),
    }),
});
