import { Router } from 'express'
import { parseInput } from '../validation.js'
import { loginSchema, registerSchema } from './auth.schemas.js'
import { loginUser, registerUser } from './auth.service.js'

export const authRouter = Router()

authRouter.post('/register', async (req, res) => {
  const user = await registerUser(parseInput(registerSchema, req.body))
  res.status(201).json({ user })
})

authRouter.post('/login', async (req, res) => {
  res.json(await loginUser(parseInput(loginSchema, req.body)))
})
