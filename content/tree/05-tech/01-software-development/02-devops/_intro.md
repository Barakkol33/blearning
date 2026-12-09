---
source: blearning/tech/software-development/devops/_index.md
---
What a good DevOps engineer needs to know today, from the first Linux command to running production systems: containers and Kubernetes, clouds, infrastructure as code, the code and runtimes you operate, delivery, databases, the common backing services, observability, security and reliability. It ends with a hands-on exercise that deploys a real application to a local Kubernetes cluster.

**New here? Start with the talk:** [[talk|From Code to the Real World]] - the big picture in 40 minutes of slides, with a live Kubernetes demo you can run yourself.

**Not technical?** [[hitech-devops-101|Hi-tech & DevOps 101]] - slides for everyone who is not a developer: the words, the process, the cloud, cyber and the people, without any code. There is also a version that adds one company's products: [[devops-101|Hi-tech, DevOps & JFrog 101]].

## How to use this guide

- **What is there to know?** [[devops-topics|Topics to know]] lists, on one page, the advanced topics and technologies of every page, each with a line on what it is, so you can see what belongs to the field and look up what you do not know.
- **What should I know, and in what order?** The [[roadmap|roadmap]] follows the industry's best-known list of DevOps topics, and shows where each one is in the guide and in the lab.
- **Learning from zero:** read chapters 1 and 2 in order, then do the [[exercise|exercise]]. After that, take the other chapters in any order.
- **Theory and practice:** the pages are the theory. The more useful parts can also be practiced, and a page whose topic is practiced ends with a section "In the lab". The [[lab|lab]] is a complete small platform on your laptop (applications, PostgreSQL, Redis, Kafka, Elasticsearch, Prometheus and Grafana), deployed with Pulumi, with a list of things to load and break.
- **Filling gaps:** every page stands on its own, and is divided into levels. Pick the page and the level you need from the table below.
- **Before the hands-on pages:** follow the [[prerequisites|prerequisites]] to install the tools and pre-pull the Docker images. This matters most if you will work without internet access.
- **While working:** keep the [[cheatsheet|cheatsheet]] open (Linux, Docker, Kubernetes). There is also a [[cheatsheet-windows|Windows version]].

## Levels

Every topic page is divided into level sections, so you can choose a level for each topic and each chapter: read only the Intro sections of a chapter for the big picture, or go straight to Advanced on a topic you already work with. A page has only the levels that are written, and each page lists its levels at the top.

| Level | What the section gives you |
|---|---|
| **Intro** | The terms, why the topic matters, and one small example |
| **Beginner** | Simple hands-on: enough to set it up and use it yourself |
| **Advanced** | Deep: how it works inside, how to run it in production, how it fails. Every page's Advanced section starts or ends with "Topics to know": the names to know at this level |

## Chapters, pages and levels

A link in a level column opens that section of the page. An empty cell means the level is not written yet. **topics** in the Advanced column means that the Advanced section is, for now, only a list of the topics and technologies to know at that level, to look up by name.

| # | Chapter | Page | Intro | Beginner | Advanced |
|---|---|---|---|---|---|
| 1 | Get started | [[intro|What is DevOps]]: the ideas, the stack and how delivery is measured | [[intro|intro]] |  | [[intro|topics]] |
| 1 | Get started | [[linux|Linux and the command line]]: filesystem, text processing, networking, bash scripting | [[linux|intro]] | [[linux|beginner]] | [[linux|topics]] |
| 1 | Get started | [[get-started-networking|Networking]]: DNS, TLS, HTTP, SSH, firewalls | [[get-started-networking|intro]] | [[get-started-networking|beginner]] | [[get-started-networking|topics]] |
| 1 | Get started | [[linux-internals|Linux internals]]: processes, cgroups, troubleshooting a server | [[linux-internals|intro]] | [[linux-internals|beginner]] | [[linux-internals|topics]] |
| 2 | Containers | [[docker|Docker]]: images, containers, volumes, networking, Dockerfile, Compose, small and safe images | [[docker|intro]] | [[docker|beginner]] | [[docker|topics]] |
| 2 | Containers | [[kubernetes|Kubernetes]]: architecture, objects, kubectl, Helm, kind |  | [[kubernetes|beginner]] | [[kubernetes|topics]] |
| 2 | Containers | [[kubernetes-production|Kubernetes in production]] | [[kubernetes-production|intro]] |  | [[kubernetes-production|topics]] |
| 3 | Cloud | [[cloud-concepts|Cloud concepts]] | [[cloud-concepts|intro]] |  | [[cloud-concepts|topics]] |
| 3 | Cloud | [[aws|AWS]] | [[aws|intro]] |  | [[aws|topics]] |
| 3 | Cloud | [[azure|Azure]] | [[azure|intro]] |  | [[azure|topics]] |
| 3 | Cloud | [[gcp|GCP]] | [[gcp|intro]] |  | [[gcp|topics]] |
| 3 | Cloud | [[serverless|Serverless]] | [[serverless|intro]] |  | [[serverless|topics]] |
| 4 | Infrastructure as code | [[terraform|Terraform]] | [[terraform|intro]] |  |  |
| 4 | Infrastructure as code | [[configuration|Configuration and images]] | [[configuration|intro]] |  | [[configuration|topics]] |
| 5 | Code | [[languages|Languages]] | [[languages|intro]] |  | [[languages|topics]] |
| 5 | Code | [[runtimes|Runtimes and engines]] | [[runtimes|intro]] |  | [[runtimes|topics]] |
| 5 | Code | [[frameworks|Frameworks]] | [[frameworks|intro]] |  | [[frameworks|topics]] |
| 5 | Code | [[apis|APIs]] | [[apis|intro]] |  | [[apis|topics]] |
| 6 | Delivery | [[git|Git and code hosting]] | [[git|intro]] | [[git|beginner]] | [[git|topics]] |
| 6 | Delivery | [[ci-cd|CI/CD]] | [[ci-cd|intro]] |  | [[ci-cd|topics]] |
| 6 | Delivery | [[artifacts|Artifacts and registries]] | [[artifacts|intro]] |  | [[artifacts|topics]] |
| 6 | Delivery | [[deployment-strategies|Deployment strategies]] | [[deployment-strategies|intro]] |  | [[deployment-strategies|topics]] |
| 6 | Delivery | [[gitops|GitOps]] | [[gitops|intro]] |  | [[gitops|topics]] |
| 7 | Databases | [[internals|How databases work]] | [[internals|intro]] |  | [[internals|topics]] |
| 7 | Databases | [[replication|Replication and scaling]] | [[replication|intro]] |  | [[replication|topics]] |
| 7 | Databases | [[operations|Operating a database]] | [[operations|intro]] |  | [[operations|topics]] |
| 7 | Databases | [[health|Database health]]: the questions for every data system |  |  | [[health|advanced]] |
| 7 | Databases | [[postgres|PostgreSQL]] | [[postgres|intro]] |  | [[postgres|advanced]] |
| 7 | Databases | [[elasticsearch|Elasticsearch]] | [[elasticsearch|intro]] |  | [[elasticsearch|advanced]] |
| 7 | Databases | [[redis|Redis]] | [[redis|intro]] |  | [[redis|advanced]] |
| 7 | Databases | [[mongodb|MongoDB]] | [[mongodb|intro]] |  | [[mongodb|advanced]] |
| 7 | Databases | [[clickhouse|ClickHouse]] | [[clickhouse|intro]] |  | [[clickhouse|topics]] |
| 8 | Services | [[messaging|Messaging and queues]] | [[messaging|intro]] |  | [[messaging|topics]] |
| 8 | Services | [[kafka|Kafka]] | [[kafka|intro]] |  | [[kafka|advanced]] |
| 8 | Services | [[caching|Caching and Redis]] | [[caching|intro]] |  | [[caching|topics]] |
| 8 | Services | [[search|Search]] | [[search|intro]] |  | [[search|topics]] |
| 8 | Services | [[object-storage|Object storage]] | [[object-storage|intro]] |  | [[object-storage|topics]] |
| 8 | Services | [[proxies|Proxies and load balancers]] | [[proxies|intro]] |  | [[proxies|topics]] |
| 8 | Services | [[service-mesh|Service mesh]] | [[service-mesh|intro]] |  | [[service-mesh|topics]] |
| 9 | Observability | [[observability-concepts|Observability]]: metrics, logs, traces, alerts | [[observability-concepts|intro]] |  | [[observability-concepts|topics]] |
| 9 | Observability | [[metrics|Metrics and Prometheus]] | [[metrics|intro]] |  | [[metrics|topics]] |
| 9 | Observability | [[monitoring|Monitoring with Prometheus, Loki and Grafana]] |  | [[monitoring|beginner]] | [[monitoring|topics]] |
| 9 | Observability | [[loki|Loki and LogQL]] |  | [[loki|beginner]] | [[loki|topics]] |
| 10 | Security | [[devsecops|DevSecOps]]: secrets, scanning, the supply chain | [[devsecops|intro]] |  | [[devsecops|topics]] |
| 10 | Security | [[authentication|Authentication]]: cookies, tokens, JWT, OAuth, OIDC | [[authentication|intro]] | [[authentication|beginner]] | [[authentication|topics]] |
| 11 | Reliability | [[sre|SRE]] | [[sre|intro]] |  | [[sre|topics]] |
| 11 | Reliability | [[finops|Cost (FinOps)]] | [[finops|intro]] |  | [[finops|topics]] |

Two chapters are practice and are not divided into levels:

| # | Chapter | Page |
|---|---|---|
| 12 | Exercise | [[instructions|Guestbook on Kubernetes]], with a [[exercise-solutions|solution]]. Beginner level |
| 13 | Lab | [[lab|A platform on your laptop]]: a cluster with apps, databases and monitoring. Beginner level |
| 13 | Lab | [[pulumi|Pulumi: how the lab is deployed]] |
| 13 | Lab | [[experiments|Experiments]]: load, failures and database incidents |
| 13 | Lab | [[lab-cloud|The lab in a cloud]]: AWS, GCP, Azure |

## How a page is built

```text
# Title
What it is and why you care, and the list of levels on the page
## Intro        terms, what is special about it, one small example
## Beginner     a hands-on walkthrough you can run on a laptop or a free cloud tier
## Advanced     internals, production practice, what to watch, failure modes, tuning
## See also
```

## Exercise

[[exercise|Guestbook on Kubernetes]]: build a web app, containerize it, deploy it to a kind cluster with the Kubernetes objects from chapter 2 (Namespace, ConfigMap, Secret, StatefulSet, Deployment, Service, Job), and package it as a Helm chart.

The plan for what to deepen next is in [todo.md](https://github.com/Barakkol33/blearning/blob/main/content/tech/software-development/devops/todo.md) on GitHub.
