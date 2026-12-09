---
id: gitops
title: GitOps
lang: en
aliases: ["tech/software-development/devops/delivery/gitops","tech/software-development/devops-advanced/delivery/gitops"]
source: blearning/tech/software-development/devops/06-delivery/gitops.md
---
# GitOps

In GitOps, a Git repository holds the full description of what should run, and a controller inside the cluster keeps the cluster equal to it. Nobody runs `kubectl apply` by hand and the pipeline does not push to the cluster. To change production you merge a commit.

**Levels on this page:** [Intro](#intro) · [Advanced](#advanced)

## Intro

### Terms

| Term | Meaning |
|---|---|
| Desired state | What Git says should run |
| Actual (live) state | What really runs in the cluster |
| Reconciliation | The loop that compares the two and fixes the difference |
| Sync | Applying the desired state to the cluster |
| Drift | A difference between the cluster and Git, usually from a manual change |
| Self-heal | The controller reverts drift automatically |
| Prune | Deleting from the cluster what was deleted from Git |
| Push model | A pipeline with cluster credentials runs the deployment |
| Pull model | A controller in the cluster pulls from Git. No cluster credentials leave the cluster |
| Config repository | The repository with manifests, separate from the application's source code |

### The tools

| Tool | Notes |
|---|---|
| **Argo CD** | The most common. A web UI that shows every application and its sync state |
| **Flux** | A set of controllers, no UI of its own, very composable |
| **Helm** | Packages manifests as charts with values per environment |
| **Kustomize** | Overlays on plain manifests: a base plus patches per environment |

Argo CD and Flux both deploy Helm charts, Kustomize overlays and plain YAML.

### What it gives you

- **History and audit**: `git log` is the full record of who changed what, when, and why.
- **Rollback**: `git revert`.
- **Review**: a production change is a pull request.
- **Recovery**: a lost cluster is rebuilt by pointing a new one at the repository.

### A small example: an Argo CD application

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: guestbook
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/argoproj/argocd-example-apps
    targetRevision: HEAD
    path: guestbook
  destination:
    server: https://kubernetes.default.svc
    namespace: guestbook
  syncPolicy:
    automated:
      prune: true        # delete what was removed from Git
      selfHeal: true     # revert manual changes
    syncOptions:
      - CreateNamespace=true
```

After `kubectl apply -f app.yaml`, Argo CD deploys everything in that folder and keeps watching. Try it:

```bash
kubectl -n guestbook scale deployment guestbook-ui --replicas 5
kubectl -n guestbook get deployment guestbook-ui -w
# Within moments the replicas go back to the number written in Git.
```

### How CI and GitOps fit together

1. The [[ci-cd|CI pipeline]] tests the code and pushes an image tagged with the commit hash.
2. The pipeline (or a bot) updates the image tag in the config repository, as a commit or a pull request.
3. The GitOps controller sees the commit and syncs the cluster.

CI never touches the cluster.

## Advanced

### Topics to know

The topics and technologies to know at this level. Each line is a name to search for, and what it is. The lists of all pages are together in [[devops-topics|Topics to know]].

- **Argo CD**: applications, sync policies, sync waves and hooks, ApplicationSets
- **Flux**: sources, Kustomizations, HelmReleases, image automation
- **Pull vs push deployment**: why the cluster pulling from Git is safer
- **Repository layout**: app repo vs config repo, a folder or branch per environment
- **Environment promotion**: promoting a version through Git: Kargo, pull requests
- **Drift detection and self-heal**: reverting changes made by hand
- **Secrets in GitOps**: Sealed Secrets, SOPS, External Secrets
- **App of apps**: one application that creates the others
- **Multi-cluster GitOps**: one Argo CD for many clusters, or one per cluster
- **Image updaters**: Argo CD Image Updater, Flux image automation
- **Rendered manifests pattern**: committing the final YAML, not only the templates
- **OpenGitOps principles**: declarative, versioned, pulled, continuously reconciled

## See also

- [[kubernetes|Kubernetes and Helm]]
- [[deployment-strategies|Deployment strategies]]
