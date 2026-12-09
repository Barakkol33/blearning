---
id: cloud-concepts
title: Cloud concepts
lang: en
aliases: ["tech/software-development/devops/cloud/concepts","tech/software-development/devops/cloud/cloud","tech/software-development/devops-advanced/cloud/concepts"]
source: blearning/tech/software-development/devops/03-cloud/concepts.md
---
# Cloud concepts

A cloud rents you computers, storage, networks and ready-made services, by the hour or by use, through an API. The three big ones (AWS, Azure, GCP) use different names for nearly the same building blocks. Learn the blocks once and the names become a translation table.

**Levels on this page:** [Intro](#intro) · [Advanced](#advanced)

## Intro

### Terms

| Term | Meaning |
|---|---|
| Region | A geographic area with data centers, e.g. Frankfurt. You choose where your resources live |
| Availability zone (AZ) | A separate data center (or group) inside a region. Spreading over zones survives the loss of one |
| IaaS | You rent raw machines, disks and networks, and manage everything on them |
| PaaS / managed service | The provider runs the software (a database, Kubernetes, a queue). You only use it |
| Serverless | You hand over code or a container. The provider runs it on demand and bills per use, down to zero |
| Shared responsibility | The provider secures the cloud itself. You secure what you put in it: access, data, configuration |
| IAM | Identity and access management: who (a user, a service) may do what on which resource |
| Role | A set of permissions that a person or a service takes on, without a permanent password |
| VPC / virtual network | Your private network inside the cloud, split into subnets |
| Object storage | Storage for files of any size by key, over HTTP. Cheap, durable, practically unlimited |
| Autoscaling | Adding and removing machines automatically, following load |
| Egress | Data leaving the cloud. It is billed, and is a common surprise on the invoice |
| Quota | A per-account limit on how much of a resource you may create |

### The same blocks, three names

| Block | AWS | Azure | GCP |
|---|---|---|---|
| Virtual machines | EC2 | Virtual Machines | Compute Engine |
| Managed Kubernetes | EKS | AKS | GKE |
| Serverless containers | ECS on Fargate, App Runner | Container Apps | Cloud Run |
| Functions | Lambda | Functions | Cloud Run functions |
| Object storage | S3 | Blob Storage | Cloud Storage |
| Block disks | EBS | Managed Disks | Persistent Disk |
| Relational database | RDS, Aurora | Azure SQL, Database for PostgreSQL | Cloud SQL, AlloyDB, Spanner |
| NoSQL database | DynamoDB | Cosmos DB | Firestore, Bigtable |
| Cache | ElastiCache | Azure Cache for Redis | Memorystore |
| Queues and events | SQS, SNS, Kinesis, MSK | Service Bus, Event Hubs, Event Grid | Pub/Sub |
| Data warehouse | Redshift | Synapse, Fabric | BigQuery |
| Private network | VPC | Virtual Network (VNet) | VPC |
| Load balancer | ELB (ALB, NLB) | Load Balancer, Application Gateway | Cloud Load Balancing |
| DNS | Route 53 | Azure DNS | Cloud DNS |
| CDN | CloudFront | Front Door | Cloud CDN |
| Identity | IAM, IAM Identity Center | Entra ID, Azure RBAC | Cloud IAM |
| Secrets | Secrets Manager | Key Vault | Secret Manager |
| Monitoring | CloudWatch | Azure Monitor | Cloud Monitoring, Cloud Logging |
| Image registry | ECR | Container Registry (ACR) | Artifact Registry |
| Native IaC | CloudFormation, CDK | Bicep (ARM templates) | Infrastructure Manager |

### A small example: one web app, drawn in blocks

A typical web application uses the same six blocks in any cloud:

```text
users
  |
  v
DNS -> load balancer           (public subnet)
          |
          v
     2+ app servers            (private subnet, across 2 zones, autoscaled)
        |        |
        v        v
  managed DB   object storage
  (private)    (uploads, backups)

IAM role on the app servers: may read one bucket and one secret, nothing else.
```

Each provider page builds part of this with its own CLI: [[aws|AWS]], [[azure|Azure]], [[gcp|GCP]].

### How to choose where to run something

From most control to least work:

1. **Virtual machine**: full control, and you patch and scale it yourself.
2. **Managed Kubernetes**: the standard for many services, with real operational cost.
3. **Serverless containers**: a container in, a URL out. A good default for a small service.
4. **Functions**: short event-driven code. Limits on runtime and start-up time.

Start as high on the managed side as the workload allows, and move down only for a reason.

## Advanced

### Topics to know

The topics and technologies to know at this level. Each line is a name to search for, and what it is. The lists of all pages are together in [[devops-topics|Topics to know]].

- **The Well-Architected Framework**: the pillars: operations, security, reliability, performance, cost, sustainability
- **Shared responsibility model**: what the provider secures and what you do
- **Regions, availability zones and edge locations**: designing for the failure of a zone or a region
- **Landing zones**: a prepared multi-account setup: organizations, guardrails, networking
- **Identity federation and SSO**: logging in with the company identity, no long-lived keys
- **Workload identity**: machines and pipelines getting short-lived credentials (OIDC)
- **Network design**: hub and spoke, transit gateways, peering, private endpoints
- **Hybrid connectivity**: site-to-site VPN, Direct Connect, ExpressRoute, Interconnect
- **Disaster recovery strategies**: backup and restore, pilot light, warm standby, active-active; RPO and RTO
- **Multi-cloud and cloud-agnostic design**: when it is worth it and what it costs
- **Quotas and service limits**: the ceilings you hit at scale
- **Tagging strategy**: ownership, environment and cost center on every resource
- **The 6 Rs of migration**: rehost, replatform, refactor, repurchase, retire, retain

## See also

- [[serverless|Serverless]]: options 3 and 4 in detail
- [[aws|AWS]], [[azure|Azure]], [[gcp|GCP]]
