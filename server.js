const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { configDotenv } = require('dotenv');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');

configDotenv();

const app = express();
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/health', (req, res) => {
    res.json({ message: 'Server is Running' });
});

app.post('/notes', async (req, res) => {
    try {
        const { title, body } = req.body;

        if (!title || !body) {
            return res.status(400).json({ error: 'Title and body required' });
        }

        if (typeof title !== 'string' || title.trim() === '') {
            return res.status(400).json({ error: 'Title cannot be empty' });
        }

        if (typeof body !== 'string' || body.trim() === '') {
            return res.status(400).json({ error: 'Body cannot be empty' });
        }

        const note = await prisma.note.create({
            data: {
                title: title.trim(),
                body: body.trim(),
            },
        });
        res.status(201).json(note);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create note' });
    }
});

app.get('/notes', async (req, res) => {
    try {
        const notes = await prisma.note.findMany();
        res.json(notes);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch the notebook' });
    }
});

app.get('/notes/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);

        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid note ID' });
        }

        const note = await prisma.note.findUnique({
            where: { id: id },
        });

        if (!note) {
            return res.status(404).json({ error: 'Note not found' });
        }

        res.json(note);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch note' });
    }
});

app.put('/notes/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid note ID' });
        }

        const { title, body } = req.body;

        if (title === undefined && body === undefined) {
            return res.status(400).json({ error: 'At least one field must be provided' });
        }

        if (title !== undefined) {
            if (typeof title !== 'string' || title.trim() === '') {
                return res.status(400).json({ error: 'Title cannot be empty' });
            }
        }

        if (body !== undefined) {
            if (typeof body !== 'string' || body.trim() === '') {
                return res.status(400).json({ error: 'Body cannot be empty' });
            }
        }

        const updateData = {};
        if (title !== undefined) updateData.title = title.trim();
        if (body !== undefined) updateData.body = body.trim();

        const note = await prisma.note.update({
            where: { id: id },
            data: updateData,
        });

        res.json(note);
    }
    catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'Note not found' });
        }
        console.error(error);
        return res.status(500).json({ error: 'Failed to update the note' });
    }
});

app.delete('/notes/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);

        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid note ID' });
        }
        await prisma.note.delete({
            where: { id: id },
        });
        res.json({ message: 'Note deleted successfully', id: id });
    }
    catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'Note not found' });
        }
        console.error(error);
        res.status(500).json({ error: 'Failed to delete the note' });
    }
});

app.listen(PORT, () => {
    console.log(`Server Running on http://localhost:${PORT}`);
});
