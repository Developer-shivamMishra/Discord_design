const  {z} =require("zod")

const  registerSchema = z.object({
    username : z.string().trim().min(3,{message:"username must be at least 3 characters long"}).max(20,{message:"username must be at most 20 characters long"})
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),

    email:z.string().trim().toLowerCase().pipe(z.email("Invalid email address")),

    password: z.string().min(8,"Password must be at least 8 characters long").max(100, "Password must be at most 100 characters long"),


})

const loginSchema = z.object({
    email:z.string().trim().toLowerCase().pipe(z.email("Invalid email address")),
    password: z.string().min(8,"Password must be at least 8 characters long").max(100, "Password must be at most 100 characters long"),
})


module.exports = {
    registerSchema,loginSchema
}