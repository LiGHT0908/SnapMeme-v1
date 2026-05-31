import { FastifyInstance } from "fastify";
import { fetchMemes } from "../controllers/meme.controller";


export async function memeRoutes(fastify: FastifyInstance) {
    fastify.get("/memes", fetchMemes);
}