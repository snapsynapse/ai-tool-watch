'use strict';

// Project record shown on the home page: the legacy video and the facts of the freeze.
// The player plays position `playlist_position` of the "for the record" series playlist,
// so a re-cut is swapped on YouTube and this file never changes. `youtube_id` is the cut
// the page shipped with: the fallback when YouTube's player script does not load.
// Source: legacy-video kit, projects/aitoolwatch.json and site/v8 (approved script).
module.exports = Object.freeze({
    status_word: 'Frozen',
    frozen_on: '2026-11-20',
    frozen_on_long: 'November 2026',
    playlist_id: 'PLD3ZryqTzRWY',
    playlist_position: 4,
    youtube_id: 'L0gR4ND9-9M',
    video_title: 'AI Tool Watch: for the record',
    video_length: '3:46',
    video_length_spoken: '3 minutes 46 seconds',
    video_duration: 'PT3M46S',
    video_upload_date: '2026-11-30',
    video_description: 'A plain-English reference for what each AI can actually do, on which plan. A record of AI Tool Watch, made in November 2026: what it was for, where it came from, how it worked, and why it ended.',
    capture_date: '2026-11-21',
    capture_date_long: 'November 21, 2026',
    reason: [
        'The tool market changed too much in 2026. Always-on agents arrived, like Grok Bots and OpenAI\'s Dots, and they didn\'t fit in a table of features. And pricing got complex enough that a reference like this one became less useful.',
        'In the end, this was a case of solving our own problem, then open sourcing the solution until it was no longer needed.'
    ],
    origin: 'Started in January 2026 as a teaching tool and student reference for the workshops Snap Synapse was teaching on applying AI. Rebuilt around capabilities in March at airef.snapsynapse.com, then a standalone tool as AI Tool Watch in April.',
    final_release: 'v4.2.0',
    final_release_date: '2026-12-14',
    final_release_date_long: 'December 2026',
    license: 'MIT',
    // One paragraph per chapter of the approved v8 script, words as voiced.
    transcript: [
        'AI plans changed faster than anyone could track. AI Tool Watch kept one plain-English answer to a simple question: what can this AI actually do?',
        'This was the site. Pick a capability, check your plan, get the real answer. Eighteen capabilities, grouped by what we wanted the AI to do for us. Each card said what counted and what didn\'t. Hearing audio counted when it took spoken input. Text-only chat didn\'t. Under each capability sat the real features, product by product. Every one showed which plans unlocked it, which platforms it ran on, and the date it was last verified. Compare put products side by side, capability by capability.',
        'It started in January as a feature tracker: a teaching tool and student reference for the workshops Snap Synapse was teaching on applying AI. In March it was rebuilt around capabilities instead of product names, at airef.snapsynapse.com. In April it became AI Tool Watch, a standalone tool, maintained with the rigor of a paid product. And in October we narrowed it to hosted products and archived the rest. The archive kept three self-hosted runtimes and eleven open-model records, each with its last-verified date.',
        'There was no database and no framework. Every claim lived in a plain markdown file. One build script with zero dependencies turned those files into the site, the API and a feed. That was the whole stack. And every change went on the record. The timeline listed what changed, for which product, on which date.',
        'Keeping it true was the real work. It was built to recheck the stored claims twice a week, with a cascade of four models. Each one searched, cited its sources and voted. A vendor\'s own model never judged its own product. Two independent no-change votes, and the checked date moved. But models only vote. Under the final rules, a change or a disagreement never touched the data. It went to a person, who read the vendor\'s own page. Only that review could move the verified date.',
        'It was built for agents as much as for people. The same data was a static JSON API: no key, no sign-up, no rate limit. And a read-only MCP server gave an assistant fifteen tools to look things up, with the evidence attached. It ended after six releases, under the MIT license.',
        'So why retire it? The tool market changed too much in twenty twenty-six. Always-on agents arrived, like Grok Bots and OpenAI\'s Dots, and they didn\'t fit in a table of features. And pricing got complex enough that a reference like this one became less useful. In the end, this was a case of solving our own problem, then open sourcing the solution until it was no longer needed. AI Tool Watch was frozen in November of twenty twenty-six, every claim keeping the date it was last checked. For the record.'
    ]
});
