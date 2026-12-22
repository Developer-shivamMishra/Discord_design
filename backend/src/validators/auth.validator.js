const  {z, email} =require("zod")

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

const verifyEmailShema  = z.object({
    token:z.string().trim().min(1,"verification token is required")
})

const forgotPasowordSchema  = z.object({
    email:z.string().trim().toLowerCase().pipe(z.email("Invalid email  address"))
})

const  resetPasswordSchema = z.object({
    email:z.string().trim().toLowerCase().pipe(z.email("Invalid email address")),
    otp:z.string().trim().regex(/^\d{6}$/,"OTP must be 6 digit number"),
    newPassword : z.string().min(8,"password must be atleat 8 characters").max(100,"password is  too long")
})

const googleSchema= z.object({
    idToken  : z.string().trim().min(1,"Google  ID  Token is required")
})
module.exports = {
    registerSchema,loginSchema,verifyEmailShema,forgotPasowordSchema,resetPasswordSchema,googleSchema
}