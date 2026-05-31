import { embed } from "ai";
import { openrouter } from "@openrouter/ai-sdk-provider";

export async function createEmbeddings(text: string) {

    const { embedding } = await embed({
        model: openrouter.textEmbeddingModel("openai/text-embedding-3-small"),
        value: text,
    });

    return embedding;
}