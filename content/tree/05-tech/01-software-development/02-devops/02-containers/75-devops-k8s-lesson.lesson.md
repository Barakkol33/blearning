---
id: devops-k8s-lesson
title: How Kubernetes works
lang: en
source: quizplay/devops/subjects/kubernetes/lesson.json
---
# How Kubernetes works

## Why Kubernetes

Docker runs containers on one machine. In production you need more: if the machine crashes, the containers die with it; if traffic spikes, you need more copies fast; with 50 services you need automated deployment and networking.

Kubernetes is a **container orchestration system**. You describe the **desired state** in YAML ("run 3 copies of my app"), and it keeps working to make reality match. A crashed container is restarted; a dead node's work moves elsewhere.

## The control plane: the brain

- **kube-apiserver**: the front door. Every kubectl command and every component talks to it.
- **etcd**: a key-value store with all cluster state.
- **kube-scheduler**: picks a node for each new Pod.
- **kube-controller-manager**: runs controllers that watch state and fix it. The Deployment controller keeps the right number of pods.

## Nodes: the muscle

- **kubelet**: the agent on each node. Makes sure its pods run, and restarts crashed containers.
- **container runtime** (usually `containerd`): actually runs the containers.
- **kube-proxy**: routes traffic for a Service to the right pods.
- **CNI plugin**: pod-to-pod networking.

## From a command to a running container

1. kubectl sends the request to the **API server**.
2. The API server stores the desired state in **etcd**.
3. The **Deployment controller** creates a ReplicaSet.
4. The ReplicaSet controller creates Pod objects.
5. The **scheduler** assigns each Pod to a node.
6. The **kubelet** on that node pulls the image and starts the container.
