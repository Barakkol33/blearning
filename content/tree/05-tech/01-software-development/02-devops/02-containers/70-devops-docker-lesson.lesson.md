---
id: devops-docker-lesson
title: Docker in 5 minutes
lang: en
source: quizplay/devops/subjects/docker/lesson.json
---
# Docker in 5 minutes

## What Docker does

Docker packages an application together with everything it needs to run (the libraries, the runtime, the configuration) into one file, an **image**, and runs it as an isolated process, a **container**.

The same image runs on a laptop, in CI and in production, which ends "it works on my machine". CI builds an image, a registry stores it, and Kubernetes runs it.

## Five words to know

- **Image**: a read-only package of the app and its dependencies. Built once, run many times.
- **Container**: a running instance of an image. A normal Linux process with its own view of files, network and processes.
- **Dockerfile**: the recipe an image is built from, one instruction per line. Each instruction adds a **layer**.
- **Registry**: a server that stores images: Docker Hub, ghcr.io, ECR.
- **Tag**: a movable name for an image version, like `nginx:1.27-alpine`. `latest` is only the default tag, not "the newest". A **digest** (`sha256:…`) never moves.

## Not a small virtual machine

A VM has its own kernel on emulated hardware. A container is a process on the host's kernel that the kernel isolates:

- **Namespaces** give it its own view: process IDs, network, filesystem, host name.
- **cgroups** set limits: CPU, memory, I/O. Above its memory limit the kernel kills it: exit code **137** (`OOMKilled` in Kubernetes).
- A **layered filesystem** (OverlayFS): the image's read-only layers with a thin writable layer on top, thrown away with the container.

So a container starts in milliseconds, and anything written outside a **volume** is lost when it is removed.

## Ports, volumes and networks

`-p 127.0.0.1:8088:80` forwards port 8088 on the host to port 80 in the container. Without the `127.0.0.1`, the port is open to the whole network.

A **volume** outlives the container: put database files there.

On a network you create, Docker runs a DNS server and a container's name is its host name. `localhost` inside a container is the container itself, never another container.
