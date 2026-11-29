# Container and cluster deployment

## Docker Compose

The app requires a PostgreSQL database. Create one separately, copy `.env.example` to `.env`, and set `DATABASE_URL` and a random `JWT_SECRET` (at least 32 characters). The database schema must already be applied using the project's Drizzle workflow.

```powershell
Copy-Item .env.example .env
docker compose up --build -d
```

Open `http://localhost:8080`. Nginx serves the React app and proxies `/api` and `/health` to the backend container. Set `WEB_PORT` to change the local port. The proxy allows the app's 5 MB student import uploads and the browser talks to the API through the same origin.

## Kubernetes

The manifests in `k8s/` deploy two backend and frontend replicas. PostgreSQL remains external. Create the namespace and application secret before applying the workload:

```powershell
docker build -t student-management-backend:local ./backend
docker build -t student-management-frontend:local ./frontend
kubectl apply -f k8s/namespace.yaml
kubectl -n student-management create secret generic app-secrets `
  --from-literal=DATABASE_URL="$env:DATABASE_URL" `
  --from-literal=JWT_SECRET="$env:JWT_SECRET"
kubectl apply -f k8s/app.yaml
```

The example image names work when those images are available to the cluster (for example, with a local cluster's image loader). For a remote cluster, build and push both images to a registry, update the image references in `k8s/app.yaml`, and configure registry pull credentials if needed. The frontend service is `LoadBalancer`; use your cluster's ingress or port-forwarding setup if it does not provide load balancers.

## Ansible

Install Docker with its engine running, Ansible, the Python Docker SDK, the Kubernetes Python client, and the required collections. Configure access to a Kubernetes cluster through the current user's kubeconfig. Set `DATABASE_URL` and a random `JWT_SECRET` of at least 32 characters in the environment, then run:

```powershell
ansible-galaxy collection install -r ansible/requirements.yml
ansible-playbook ansible/deploy.yml
```

The playbook builds both local images, creates the namespace and secret, and applies the Kubernetes workloads. For a remote cluster, set `BACKEND_IMAGE` and `FRONTEND_IMAGE` to registry image references, authenticate Docker to that registry, and set `PUSH_IMAGES=true` before running Ansible. Ensure the cluster can pull those images. `KUBECONFIG` may be set to use a non-default kubeconfig path. Secrets are passed as environment variables and are not stored in the repository.
