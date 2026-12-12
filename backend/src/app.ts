import express from 'express'

// Kept separate from server.ts so tests can use the app without opening a port.
export const app = express()

app.use(express.json())
