---
id: roadmap
title: Roadmap: what the industry expects, and where it is in the guide
lang: en
aliases: ["tech/software-development/devops/roadmap"]
source: blearning/tech/software-development/devops/roadmap.md
---
# Roadmap: what the industry expects, and where it is in the guide

The best-known public list of what a DevOps engineer is expected to know is the [DevOps roadmap of roadmap.sh](https://roadmap.sh/devops), a community-maintained map of about 160 topics. This page follows its sections in order, and shows for each one where the guide covers it, at which level, and whether it can be practiced in the [[lab|lab]].

Use it in two ways: as a study order, from top to bottom, and as a check of what the guide does not cover yet.

## The roadmap, section by section

"Level" is the deepest level the guide has for the section today. The levels are explained in the [[devops|overview]].

| # | Roadmap section | Its topics | In the guide | Level | In the lab |
|---|---|---|---|---|---|
| 1 | A programming language | Python, Go, JavaScript, Ruby, Rust | [[languages|Languages]], [[runtimes|Runtimes]] | intro | The application is Node.js, the infrastructure is TypeScript |
| 2 | Operating system | Linux distributions, BSD, Windows | [[linux|Linux]], [[linux-internals|Linux internals]] | beginner | The CPU problem of the lab's first run was found with these tools |
| 3 | Terminal knowledge | Bash, text tools, process and performance monitoring, networking tools, editors | [[linux|Linux]] (text tools, Bash), [[linux-internals|Linux internals]] (process, memory, disk monitoring, `strace`, systemd), [[cheatsheet|cheatsheet]] | beginner | `lab.sh` is a Bash script worth reading |
| 4 | Version control and hosting | Git, GitHub, GitLab, Bitbucket | [[git|Git and code hosting]] (rebase, conflicts, `reflog`, hooks, protected branches, force push with a lease) | beginner | The lab's workflow: path filters, the jobs a protected branch would require |
| 5 | Containers | Docker, LXC | [[docker|Docker]] (images, Compose, [[docker|small and safe images]]: build cache, multi-stage, non-root, scanning with Trivy, pinning, run-time limits) | beginner | One image, three roles. Its Dockerfile [[docker|checked]] and npm removed from it |
| 6 | Setting up servers | Reverse and forward proxy, load balancer, caching server, firewall, nginx, Apache, Caddy | [[proxies|Proxies and load balancers]], [[caching|Caching]] | intro | Traefik as the door, Redis as the cache |
| 7 | Networking and protocols | OSI model, DNS, HTTP, HTTPS, TLS, SSH, FTP, email protocols | [[get-started-networking|Networking]] (DNS, TLS and a CA, HTTP timing, SSH through a bastion, a firewall), [[apis|APIs]] | beginner | Routing by host name, cluster DNS |
| 8 | Cloud providers | AWS, Azure, GCP and smaller providers | [[cloud-concepts|Cloud concepts]], [[aws|AWS]], [[azure|Azure]], [[gcp|GCP]] | intro | [[lab-cloud|The lab in a cloud]], as a plan |
| 9 | Serverless | Lambda, Azure Functions, Cloud Run functions, Cloudflare, Vercel, Netlify | [[serverless|Serverless]] | intro | |
| 10 | Provisioning | Terraform, Pulumi, CloudFormation, CDK | [[terraform|Terraform]], [[pulumi|Pulumi in the lab]] | beginner | The whole lab is one Pulumi program |
| 11 | Configuration management | Ansible, Chef, Puppet, Salt | [[configuration|Configuration and images]] | intro | |
| 12 | CI/CD tools | GitHub Actions, GitLab CI, Jenkins, CircleCI and others | [[ci-cd|CI/CD]], [[deployment-strategies|Deployment strategies]] | intro | A workflow deploys and tests the lab. Rolling update and rollback |
| 13 | Secret management | Vault, SOPS, Sealed Secrets, External Secrets, cloud secret managers | [[devsecops|DevSecOps]] | intro | |
| 14 | Infrastructure monitoring | Prometheus, Grafana, Datadog, Zabbix | [[observability-concepts|Observability]], [[metrics|Metrics]], [[monitoring|Monitoring]] | beginner | Prometheus, Grafana, a dashboard, 19 alert rules |
| 15 | Logs management | Elastic Stack, Loki, Graylog, Splunk | [[loki|Loki]], [[search|Search]], [[elasticsearch|Elasticsearch]] | beginner | JSON logs from the application. No log store yet |
| 16 | Application monitoring | OpenTelemetry, Jaeger, Datadog, New Relic, Dynatrace | [[observability-concepts|Observability]] | intro | Application metrics. No tracing yet |
| 17 | Container orchestration | Kubernetes, managed Kubernetes (EKS, GKE, AKS), ECS, OpenShift, Docker Swarm | [[kubernetes|Kubernetes]], [[kubernetes-production|Kubernetes in production]], [[instructions|exercise]] | beginner | A three-node cluster: probes, autoscaling, disruption budgets, a drain |
| 18 | Artifact management | Artifactory, Nexus, Cloudsmith | [[artifacts|Artifacts and registries]] | intro | |
| 19 | GitOps | Argo CD, Flux | [[gitops|GitOps]] | intro | |
| 20 | Service mesh | Istio, Linkerd, Consul, Envoy | [[service-mesh|Service mesh]] | intro | |
| 21 | Cloud design patterns | Availability, data management, design and implementation, management and monitoring | [[intro|What is DevOps]], [[sre|SRE]], [[replication|Replication and scaling]] | intro | Failure experiments: pods, a database, a node |

## What the guide adds to the roadmap

The roadmap lists tools. A DevOps engineer is also expected to keep the data layer alive and to reason about cost and reliability, and that is where much of the day goes. The guide therefore has chapters the roadmap does not:

| Topic | In the guide | In the lab |
|---|---|---|
| How databases work, and how to operate them | [[internals|Internals]], [[replication|Replication]], [[operations|Operations]] | Query plans and an index |
| A page per database, with what to watch and the common incidents | [[postgres|PostgreSQL]], [[elasticsearch|Elasticsearch]], [[redis|Redis]], [[mongodb|MongoDB]], [[clickhouse|ClickHouse]], [[health|Database health]] | Lock queues, connection limits, evictions, a yellow cluster |
| Messaging | [[messaging|Messaging and queues]], [[kafka|Kafka]] | Consumer lag and its fix |
| Object storage | [[object-storage|Object storage]] | |
| The code you operate | [[runtimes|Runtimes]], [[frameworks|Frameworks]], [[apis|APIs]] | An application built to be operated |
| Security as a whole | [[devsecops|DevSecOps]] | |
| Authentication: cookies, sessions, the `Authorization` header, JWT, OAuth 2.0, OIDC | [[authentication|Authentication]] | |
| Reliability and cost | [[sre|SRE]], [[finops|FinOps]] | An alert on what users feel |

## What is not covered

Roadmap topics that the guide does not have, by choice or not yet:

| Topic | Status |
|---|---|
| Email protocols (SMTP, IMAP, POP3, SPF, DKIM, DMARC) | Not planned. Few DevOps roles run mail servers today |
| FTP and SFTP | Not planned beyond a mention |
| BSD systems, LXC, Docker Swarm | Not planned. Rare in new systems |
| Terminal editors (vim, nano) | Not planned as a page |
| Smaller cloud and hosting providers (DigitalOcean, Hetzner, Heroku, Vercel, Netlify) | Mentioned only |
| Windows as a server, IIS | Only a command cheatsheet |
| OpenShift | Not yet |
| Secret management as its own page, with a hands-on example | Planned |
| Tracing with OpenTelemetry, hands-on | Planned, in the lab |
| A log store in the lab | Planned |
| Beginner and Advanced sections for most pages | Most pages have only Intro today. See the table in the [[devops|overview]] |

## A study order

For someone starting from zero, the order of the roadmap is a good one, and it matches the chapters:

1. [[linux|Linux]] and the terminal, then [[get-started-networking|Networking]].
2. [[git|Git]].
3. [[docker|Docker]], then [[kubernetes|Kubernetes]] and the [[instructions|exercise]].
4. One cloud: [[cloud-concepts|Cloud concepts]] and one provider page.
5. [[terraform|Infrastructure as code]] and [[ci-cd|CI/CD]], with [[artifacts|Artifacts]].
6. [[observability-concepts|Observability]].
7. The [[lab|lab]]: everything above running together, and its [[experiments|experiments]].
8. Then by need: [[devops-databases|databases]], [[services|services]], [[devops-security|security]], [[sre|reliability]].
