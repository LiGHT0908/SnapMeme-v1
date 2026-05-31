import { FastifyReply, FastifyRequest } from "fastify";
import axios from "axios";
import { openrouter } from '@openrouter/ai-sdk-provider';
import { z } from "zod";
import { generateObject } from "ai";
import { sql } from "../db";
import { createEmbeddings } from "../utils/embed";


const MemeSchema = z.object({
    meme_description: z.string(),
    character_or_template: z.string(),
    why_is_it_funny: z.string(),
    cultural_context: z.string(),
    tags: z.array(z.string()),
});


export async function DescribeImage(url: string, title: string) {
    try {
        const { object } = await generateObject({
            model: openrouter.chat("moonshotai/kimi-k2.6:nitro"),
            schema: MemeSchema,
            messages: [
                {
                    role: "user",
                    content: [
                        {
                            type: "text",
                            text: `
You are a terminally online meme expert explaining memes to another internet-native person.

Your job is NOT to write an academic analysis.
Your job is to capture:
- the vibe of the meme
- the joke structure
- the internet behavior being mocked
- the emotional energy
- the type of people who would share it
- the reusable humor pattern behind it

Write naturally like someone who genuinely understands meme culture.

Avoid:
- essay-style writing
- sociology jargon
- corporate wording
- overexplaining obvious things
- formal analysis tone
- trying to sound intellectual

Do NOT sound like:
- a journalist
- a researcher
- a Wikipedia article
- a media studies student

The output should feel like:
"this is why the meme hits online"

NOT:
"a cultural analysis of digital humor."

IMPORTANT RULES:
- Be specific and concrete.
- Use internet-native wording where natural.
- Explain the joke plainly.
- Keep outputs dense but concise.
- Avoid repeating the same point across fields.
- Do not use markdown.
- Output clean plain text only.
- No bullet spam unless needed.
- Do not overdescribe tiny visual details.
- Prioritize humor mechanics over visual narration.

The goal is to produce semantic understanding optimized for:
- vector embeddings
- semantic retrieval
- meme clustering
- meme recommendation
- meme generation systems

Analyze the meme using these fields:

1. meme_description

Write a compact but information-dense description of the meme that combines:

- what is visually happening in the image
- the meme layout or format
- important text shown in the meme
- the emotional vibe or energy
- the joke structure
- the internet behavior or stereotype being mocked
- the cultural or social meaning if relevant

Start with the visual setup first, then naturally transition into the meaning and humor behind it.

This field is the MOST important field.

It will later be used for:
- vector embeddings
- semantic retrieval
- meme recommendation
- meme clustering
- meme generation

The goal is to capture the meme's full "DNA" in natural internet-native language.

Write like someone deeply familiar with meme culture explaining why the meme works online.

Avoid:
- academic wording
- essay tone
- corporate language
- overexplaining
- excessive visual detail
- sounding like a researcher

Prioritize:
- meme vibe
- humor mechanics
- emotional tone
- social archetypes
- internet-native explanation
- reusable joke patterns



2. character_or_template

Identify the ACTUAL internet meme template or recognizable reaction format being used.

Use the commonly known meme name whenever possible.

Examples of GOOD outputs:
- padme_anakin
- drake
- disaster_girl
- cheems
- wojak
- stonks
- hide_the_pain_harold
- this_is_fine
- distracted_boyfriend
- expanding_brain
- gigachad
- trollface
- jim_halpert_looking_at_camera
- woman_yelling_at_cat
- surprised_pikachu

Avoid generic descriptions like:
- two_characters_dialogue
- reaction_format
- four_panel_meme
- image_macro

If the meme uses a famous movie scene, reaction image, or recurring internet screenshot, identify the actual internet-known name of the template.

Only fall back to generic format descriptions if the meme genuinely has no recognizable template name.

3. why_is_it_funny

Explain the joke like you are explaining it to a friend online.

Focus on:
- what behavior is being mocked
- the setup vs punchline
- the social stereotype or internet behavior behind it
- why people online would instantly understand it
- the emotional energy of the joke
- whether the humor is ironic, absurd, edgy, self-aware, cringe, etc.

Avoid academic wording like:
"incongruity"
"juxtaposition"
"sociocultural commentary"

Use plain internet language instead.

4. cultural_context

Explain:
- which country, region, or internet community this meme belongs to
- what background knowledge helps understand it
- whether the joke is globally understandable or heavily culture-locked
- which platforms or online communities would spread this meme

Keep this practical and internet-focused.

5. tags

Generate a concise list of useful semantic tags.

Rules:
- lowercase only
- use underscores instead of spaces
- short tags only
- avoid generic tags
- avoid duplicate meaning
- prioritize internet-native terminology

Tags should capture:
- meme template
- humor style
- tone
- topic
- region
- internet subculture
- emotional energy

Good examples:
["india", "satire", "sarcastic", "politics", "nice_guy"]

["reaction_image", "absurdism", "twitter", "gen_z"]

["gigachad", "dating", "cringe", "zoomer_irony"]

Bad examples:
["funny"]
["meme"]
["internet"]

Keep the tags concise and retrieval-friendly.
`,
                        },
                        {
                            type: "image",
                            image: url,
                        },
                    ],
                },
            ],
        });

        return object;

    } catch (err) {
        console.error(err);
        return null; 
    }
}



export async function fetchMemes(request: FastifyRequest, reply: FastifyReply) {
    try {
        const memes = await getMemes();

        const descriptions = await Promise.all(
            memes.map(async (meme : any) =>{
                let description : any;
                try {
                    description = await DescribeImage(meme.url, meme.title);
                    if (!description) {return null;}
                    const embedding = await createEmbeddings(description.meme_description);
                    const embeddingStr =`[${embedding.join(",")}]`;
                    await sql`
                    INSERT INTO memes (
                        title,
                        image_url,
                        meme_description,
                        character_or_template,
                        why_is_it_funny,
                        cultural_context,
                        tags,
                        embedding
                    )
                    VALUES (
                        ${meme.title},
                        ${meme.url},
                        ${description.meme_description},
                        ${description.character_or_template},
                        ${description.why_is_it_funny},
                        ${description.cultural_context},
                        ${description.tags},
                        ${embeddingStr}
                    )`;
                } catch (err: any){
                    if (err.message.includes("unique")){
                        console.log("Duplicate meme skipped")
                    } else{
                        throw err;
                    }
                }
                return {
                    "title" : meme.title,
                    "url" : meme.url,
                    "description" : description,
                }
            })
        );       
        return reply.send(descriptions);
    } catch (error) {
        console.error(error);
        return reply.status(500).send({
        error: "Failed to fetch memes",
        });
    }
}


// async function getMemes() {
//     const response = await axios.get(
//         "https://www.reddit.com/r/dankmemes/hot.json?limit=10",
//         {
//             headers: {
//                 "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/137.0.0.0 Safari/537.36",
//             },
//         }
//     );

//     return response.data.data.children
//         .map((p: any) => p.data)
//         .filter((p: any) => p.url.endsWith(".jpg") || p.url.endsWith(".png") || p.url.endsWith(".jpeg"))
//         .map((p: any) => ({
//             title: p.title,
//             url: p.url,
//             ups: p.ups,
//         }));
// }


async function getMemes() {
    const response = await axios.get(
        "https://www.reddit.com/r/indianmeme/hot.json?limit=15",
        {
            headers: {
                "User-Agent": "meme-app",
            },
        }
    );

    return response.data.data.children
        .map((p: any) => p.data)
        .filter((p: any) => p.url.endsWith(".jpg") || p.url.endsWith(".png") || p.url.endsWith(".jpeg"))
        .map((p: any) => ({
            title: p.title,
            url: p.url,
            ups: p.ups,
        }));
}