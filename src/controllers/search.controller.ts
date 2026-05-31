import { FastifyReply, FastifyRequest } from "fastify";
import { generateText } from "ai";
import { openrouter } from "@openrouter/ai-sdk-provider";
import { createEmbeddings } from "../utils/embed";
import { sql } from "../db";

async function DescribeUploadedImage(buffer: Buffer, mimeType: string) {
    const { text } = await generateText({
        model: openrouter.chat("moonshotai/kimi-k2.6:nitro"),
        messages: [
            {
                role: "user",
                content: [
                    {
                        type: "text",
                        text: `Describe this image naturally and visually.

Focus on:
- people, animals, or objects present
- facial expressions and emotions
- body language and pose
- clothing and appearance
- environment and setting
- camera angle or framing if notable
- overall mood or vibe
- anything visually funny, awkward, dramatic, relatable, or expressive

If there is obvious cultural or internet context, mention it briefly.
Otherwise keep the description grounded in the actual image.

Write in a natural internet-native tone, like someone casually describing the image to a friend.

Do not:
- sound academic
- invent meme lore
- force humor analysis
- over-explain tiny details
- use bullet points
- use markdown

Keep it concise but visually rich.`
                    },
                    {
                        type: "image",
                        image: buffer,
                        mediaType: mimeType
                    }
                ]
            }
        ]
    });
    return text;
}


export async function searchMemes(request: FastifyRequest, reply: FastifyReply){
    try {
        const data = await request.file();
        if (!data) {
            return reply.status(400).send({
                error: "No image uploaded"
            });
        }
        const buffer = await data.toBuffer();
        const description = await DescribeUploadedImage(buffer, data.mimetype);
        const embedding = await createEmbeddings(description);
        const embeddingStr =`[${embedding.join(",")}]`;
        const similarMemes = await sql`
        SELECT
            title,
            image_url,
            meme_description,
            tags,
            embedding <=> ${embeddingStr}::vector
                AS distance
        FROM memes
        ORDER BY distance
        LIMIT 3`;
        console.log(similarMemes)
        return reply.send({description, similarMemes});
    } catch (error) {
        console.error(error);
        return reply.status(500).send({
            error: "Search failed",
        });
    }
}


