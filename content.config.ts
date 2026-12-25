import { defineCollection, defineContentConfig, z } from "@nuxt/content";

export default defineContentConfig({
    collections: {
        blog: defineCollection({
            source: "blog/**/*.md",
            type: "page",
            schema: z.object({
                createdAt: z.string().optional(),
                updatedAt: z.string().optional(),
                title: z.string(),
                description: z.string().optional(),
                category: z.string().optional(),
                subCategory: z.string().optional(),
                tags: z.array(z.string()).optional(),
                thumbnail: z.string().optional(),
                isRecommend: z.boolean().optional(),
            }),
        }),
        studio: defineCollection({
            source: "studio/**/*.md",
            type: "page",
            schema: z.object({
                title: z.string(),
            }),
        }),
        other: defineCollection({
            source: "other/*.md",
            type: "page",
            schema: z.object({
                createdAt: z.string(),
                title: z.string(),
                description: z.string().optional(),
            }),
        }),
        singer: defineCollection({
            source: "data/synthesizer-v-singer.csv",
            type: "data",
            schema: z.object({
                release: z.string(),
                name: z.string(),
                version: z.string(),
                language: z.string(),
                gender: z.string(),
                company: z.string(),
                voice: z.string(),
                illust: z.string(),
                image_url: z.string().optional(),
                dlsite_url: z.string().optional(),
            }),
        }),
        keySwitch: defineCollection({
            source: "data/key-switch.csv",
            type: "data",
            schema: z.object({
                manufacturer: z.string(),
                name: z.string(),
                sensor: z.string(),
                type: z.string().optional(),
                actuationForce: z.number().optional(),
                bottomOutForce: z.number().optional(),
                preTravel: z.number().optional(),
                totalTravel: z.number().optional(),
                silent: z.string().optional(),
                note: z.string().optional(),
                sourceUrl: z.string(),
                asin: z.string().optional(),
                image: z.string().optional(),
            }),
        }),
        keyCaps: defineCollection({
            source: "data/amazon-keycap.csv",
            type: "data",
            schema: z.object({
                manufacturer: z.string(),
                name: z.string(),
                material: z.string(),
                shape: z.string(),
                printing: z.string(),
                // セットに含まれるキーの数。未調査の場合は空欄
                key_count: z.string().optional(),
                concept: z.string(),
                notes: z.string(),
                asin: z.string(),
                image: z.string().optional(),
            }),
        }),
    },
});
