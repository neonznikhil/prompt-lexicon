# Research: images domain

## Scope
60 entries covering photography (shot sizes, angles, lenses, depth of field, exposure), lighting setups, colour and film, art and photography styles, composition principles, and image-model parameters/prompting for Midjourney, Stable Diffusion, Flux, OpenAI GPT Image, and Google Imagen. Sources verified by fetching (Midjourney docs, Black Forest Labs Flux docs, OpenAI image prompting guide, Google Imagen/Vertex prompt guide, Hugging Face diffusers docs, photography guides).

## Key sources used
- Midjourney aspect ratio docs - https://docs.midjourney.com/hc/en-us/articles/31894244298125-Aspect-Ratio
- Midjourney stylize docs - https://docs.midjourney.com/hc/en-us/articles/32196176868109-Stylize
- Midjourney chaos docs - https://docs.midjourney.com/docs/chaos
- Midjourney style reference docs - https://docs.midjourney.com/hc/en-us/articles/32180011136653-Style-Reference
- Flux prompting basics - https://docs.bfl.ai/guides/prompting_unified_basics
- Flux building a good prompt - https://docs.bfl.ai/guides/prompting_unified_building
- Flux prompting guide (FLUX.2) - https://docs.bfl.ai/guides/prompting_guide_flux2
- OpenAI image prompting guide - https://developers.openai.com/api/docs/guides/image-prompting
- Google Imagen prompt guide (Vertex AI) - https://cloud.google.com/vertex-ai/generative-ai/docs/image/img-gen-prompt-guide
- Hugging Face diffusers img2img pipeline - https://huggingface.co/docs/diffusers/main/en/api/pipelines/stable_diffusion/img2img
- Hugging Face diffusers inpaint pipeline - https://huggingface.co/docs/diffusers/main/en/api/pipelines/stable_diffusion/inpaint
- Hugging Face ControlNet docs - https://huggingface.co/docs/diffusers/en/using-diffusers/controlnet
- Adobe golden hour photography guide - https://www.adobe.com/creativecloud/photography/technique/golden-hour.html
- MasterClass Rembrandt lighting - https://www.masterclass.com/articles/rembrandt-lighting
- Digital Photography School butterfly lighting - https://digital-photography-school.com/how-to-achieve-perfect-butterfly-lighting
- Shutterstock portrait lighting setups - https://www.shutterstock.com/blog/portrait-lighting-setups
- cv.cm portrait lighting setups - https://cv.cm/en/reference/lighting-setups
- ExpertPhotography chiaroscuro guide - https://expertphotography.com/chiaroscuro-lighting
- Stable Diffusion practical map (CFG, samplers, LoRA) - https://ta-paperlens.web.app/en/a/image-gen-in-practice

## Context-dependent conversion notes
- Model support varies: negative prompts are supported in Stable Diffusion and Imagen but not in Flux 2/3 or OpenAI GPT Image. On models without them, describe the desired scene positively.
- Quality tags (masterpiece, 8k, ultra detailed) are outdated on modern models (Flux, Imagen, GPT Image) and can be ignored; they may still matter in legacy Stable Diffusion workflows.
- Natural-language prose prompts outperform keyword soup on Flux, Imagen, and GPT Image; Stable Diffusion still responds to weighted tag syntax.
- Midjourney V8.x removed or replaced several legacy parameters: --cref/--cw character reference and --oref/--ow omni reference were replaced by the Edit model; --q is unsupported in V8.x; --ar cannot contain decimals.
- Seed is not exposed by Flux 3 or OpenAI GPT Image, so reproducibility is not guaranteed there; Midjourney seeds are "99% identical" in V8.x.
- CFG/guidance scale ranges differ by model: Stable Diffusion typically 5-12, Flux uses about 1.5-10.
- Denoising strength (0-1) in img2img is distinct from ControlNet conditioning scale; lower denoising preserves more of the source.
- Aspect ratio syntax differs: Midjourney uses --ar 16:9, APIs use size or aspect_ratio fields.
- Film stock names (Kodak Portra, Fuji Velvia) give concrete colour references that models recognise.
- Shot-size and lighting terms are widely understood across image models and photography guides.

## Entries (60)
extreme-close-up, close-up, medium-shot, wide-shot, establishing-shot, low-angle, high-angle, wide-angle-lens, telephoto-lens, macro-lens, fisheye-lens, tilt-shift, shallow-depth-of-field, depth-of-field, bokeh, aperture, long-exposure, film-grain, lens-flare, golden-hour, blue-hour, film-stock, rim-light, rembrandt-lighting, butterfly-lighting, split-lighting, three-point-lighting, softbox, backlighting, high-key-lighting, low-key-lighting, chiaroscuro, volumetric-lighting, color-grading, teal-and-orange, color-palette, monochrome, photorealistic, cinematic-still, rule-of-thirds, negative-space, framing, negative-prompt, prompt-weighting, aspect-ratio, image-seed, stylize, chaos, style-reference, character-reference, cfg-scale, sampler, denoise-strength, img2img, inpainting, outpainting, controlnet, lora, natural-language-prompting, quality-tags.