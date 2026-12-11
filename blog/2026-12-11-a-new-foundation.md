---
slug: a-new-foundation
title: "A new foundation: M3U Editor is moving to Rust"
description: M3U Editor 1.x moves from Laravel PHP and Filament to Laravel for Rust, with a new interface built on Inertia, React, and shadcn/ui. Here's why, how we checked every line of the port, and what changes for you.
authors: [sparkison]
tags: [editor]
image: /img/blog/a-new-foundation/featured.jpg
---

import StackSwap from '@site/src/components/StackSwap';

I've been hiding under a rock for the last few weeks 🫣, and here's why: M3U Editor is moving from Laravel PHP and Filament to Laravel for Rust, with a brand new interface built on Inertia, React, and shadcn/ui. It's been carefully ported, one function at a time, and built for where the project goes next.

![A developer racing to port M3U Editor from Laravel PHP to Laravel Rust, with a whiteboard reading "Rewrite in Rust!" and a sticky note reading "Deadline ASAP"](/img/blog/a-new-foundation/featured.jpg)

<!-- truncate -->

<StackSwap
  fromLabel="M3U Editor 0.x"
  from={['php', 'laravel', 'filament']}
  toLabel="M3U Editor 1.x"
  to={['rust', 'laravel', 'inertia', 'react', 'shadcnui']}
/>

## Why Rust?

Why not! More seriously, I've wanted to dig into Rust for a long time, but never had the time or a real reason to. Then Laravel announced an official version of the framework for Rust, [laravel/rust](https://github.com/laravel/rust), and it felt like the perfect moment.

## Where we started

M3U Editor has been built and battle-tested over roughly two years, in a language I know inside and out. It started humbly: a simple way to manage my own M3U playlists. No Xtream API, no EPG support. A very basic tool for a very basic need.

It grew because you asked for things, and many of you built them. Every new feature helped the whole community, and AI coding tools sped that up even more. Today's M3U Editor is a long way from where it began.

## What Rust brings

This is the next big step toward M3U Editor being the IPTV and media manager anyone can choose, on any machine. Rust gives us things PHP couldn't:

- **Speed.** Syncs, guide processing, and everything in between run much faster.
- **Less memory.** It uses considerably less memory, which matters most on a NAS or a small home server.
- **Safety.** Rust's compiler rules out whole classes of bugs before the code ever runs, which makes for a more secure server.
- **Better-organized code.** The codebase is now split into clear domains, so it's easier to grow and maintain as M3U Editor keeps growing.

## A new interface

Moving the backend to Rust meant solving the front end too. Filament, which powers today's interface, is a PHP framework, and there's no Rust equivalent.

The closest match is [Inertia](https://inertiajs.com). Like Filament, it lets the server drive the pages, so the backend and the interface share data in one consistent way. For the interface itself we chose [React](https://react.dev) and [shadcn/ui](https://ui.shadcn.com): a large component library, built on Tailwind and Vite (both already part of our stack), with wide library support. It's a good fit, and it separates the interface from the backend more cleanly than before.

Here's an early look. Pages that haven't moved over yet show a placeholder for now.

![The new M3U Editor interface, with grouped navigation for Providers, Library, Publish, and Guide & DVR, and the account menu open with light, dark, and system themes](/img/blog/a-new-foundation/new-interface.png)

## How we checked the port

A rewrite this size is risky, so we needed a way to prove the Rust version does exactly what the PHP version did. A tool we'd already built turned out to be the answer: the [API Tester](https://github.com/m3ue/api-tester). It was made to give M3U TV testers a live mock provider, and it works just as well for parity checks.

1. We set up mock endpoints for every kind of resource M3U Editor works with.
2. A parity script ran each scenario against the PHP version and saved the results as "goldens."
3. The Rust version ran the same scenarios, and its results were compared with the goldens line by line.

That let us move quickly without guessing. Going through the code one line and one function at a time also turned up bugs the original version had missed. They're fixed in 1.x, and the test suite is tighter for it.

## What changes for you

A few things don't make the move right away:

- **Plugins are removed for now.** They'll need to be rebuilt for the new platform. If you rely on plugins, stay on the 0.x releases until we've shared a plan and ported them.
- **SQLite is no longer supported.** PostgreSQL is the database for 1.x. If you're on SQLite, you can move ahead of time with the built-in [SQLite to PostgreSQL migration](/docs/advanced/sqlite-to-postgres), available since 0.11.60. If you don't, that same migration runs for you when you upgrade to 1.x, and your playlists, channels, EPGs, users, and settings come along.

## When can I try it?

The goal is to get 1.x into your hands for testing before the new year. If all goes well, it'll be an early Christmas present. If not, call it a New Year's one. 🎁

Questions, or want to follow along as more pages move over? Come and find us on [Discord](https://discord.gg/rS3abJ5dz7) or [GitHub](https://github.com/m3ue).
