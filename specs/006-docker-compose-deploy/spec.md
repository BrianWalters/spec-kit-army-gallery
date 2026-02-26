# Feature Specification: Docker Compose Deployment

**Feature Branch**: `006-docker-compose-deploy`  
**Created**: 2026-02-26  
**Status**: Draft  
**Input**: User description: "Create a docker compose yaml file that can be used to deploy this app. As per the constitution, it should have two containers: one that runs the app, and one that functions as a web server. The web server should be NGINX and enhance performance for the web, such as gzip/brotli and http2. A node container should run the astro app and be accessible by the NGINX container. The node container should only trust the NGINX container and be cut off from the outside world. Ensure that the NGINX container passes along all important information about HTTP requests with X-Forwarded-* headers. The port should be configurable for the NGINX container via environment variable. When building the image for the astro container, make sure it only has ONLY what it needs to run the app in production. No test files or fixtures factories should be copied over. It should run with NODE_ENV=prod."

## Clarifications

### Session 2026-02-26

- Q: Should NGINX handle TLS termination (enabling browser HTTP/2), or is TLS always provided upstream? → A: TLS is always terminated upstream (cloud LB, Cloudflare, etc.); NGINX only speaks plain HTTP internally. HTTP/2 is the upstream terminator's responsibility, not NGINX's.
- Q: Should database migrations run automatically every time the Astro container starts? → A: Yes, migrations run automatically on every container start (idempotent, no operator action needed).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Deploy the Application with a Single Command (Priority: P1)

A developer or operator wants to deploy the Spec Kit Army Builder application to a server. They clone the repository, configure the desired public port via an environment variable, and run the deployment command. The application starts with an NGINX web server handling all external traffic and the Astro application running behind it, completely isolated from direct outside access.

**Why this priority**: This is the core purpose of the feature — without a working deployment configuration, nothing else matters. A single-command deployment is the minimum viable outcome.

**Independent Test**: Can be fully tested by running the deployment command and verifying the application is accessible on the configured port, serves pages correctly, and the Astro container is not reachable from outside the Docker network.

**Acceptance Scenarios**:

1. **Given** the repository is cloned and no containers are running, **When** the operator runs the deployment command, **Then** both the NGINX and Astro containers start successfully and the application is accessible via the configured port.
2. **Given** the deployment is running, **When** a user accesses the application through NGINX, **Then** pages render correctly with all expected content and styling.
3. **Given** the deployment is running, **When** an external client attempts to connect directly to the Astro container, **Then** the connection is refused because the Astro container is not exposed to the host network.

---

### User Story 2 - NGINX Enhances Web Performance (Priority: P2)

A user visits the deployed application in their browser. NGINX serves responses with compression (gzip and/or Brotli) to reduce transfer sizes and improve page load times. The user experiences faster load times compared to connecting directly to the Node server.

**Why this priority**: Performance optimization is a key responsibility of the NGINX layer as defined by the constitution. It directly impacts the end-user experience but requires the basic deployment (P1) to be functional first.

**Independent Test**: Can be tested by making HTTP requests to the NGINX container and verifying response headers indicate compression is active.

**Acceptance Scenarios**:

1. **Given** the deployment is running, **When** a browser requests a page with an `Accept-Encoding` header that includes gzip, **Then** NGINX responds with `Content-Encoding: gzip` for compressible content types (HTML, CSS, JavaScript, JSON, XML, SVG).
2. ~~**Given** the deployment is running, **When** a browser requests a page with an `Accept-Encoding` header that includes Brotli, **Then** NGINX responds with `Content-Encoding: br` for compressible content types.~~ **Removed** — Brotli dropped in favor of gzip only.

---

### User Story 3 - Configure the Public Port (Priority: P2)

An operator wants to run the application on a specific port to fit their server's networking requirements (e.g., behind a load balancer, alongside other services). They set an environment variable before running the deployment command, and NGINX listens on that port.

**Why this priority**: Port configurability is essential for real-world deployments where port 80 may already be in use. It shares P2 priority with performance because both are required for a production-ready deployment.

**Independent Test**: Can be tested by setting the environment variable to different values and verifying NGINX listens on the specified port each time.

**Acceptance Scenarios**:

1. **Given** the port environment variable is set to a custom value (e.g., 3000), **When** the operator starts the deployment, **Then** the application is accessible on port 3000.
2. **Given** the port environment variable is not set, **When** the operator starts the deployment, **Then** the application starts on a sensible default port (port 80).

---

### User Story 4 - Forwarded Headers Preserve Client Information (Priority: P2)

The Astro application needs accurate information about the original client request (IP address, protocol, host) even though NGINX sits between the client and the application. NGINX forwards this information via standard `X-Forwarded-*` headers, and the Astro container trusts these headers only when they come from NGINX.

**Why this priority**: Correct forwarded headers are critical for security (IP-based rate limiting, audit logging) and functionality (correct URL generation, redirect behavior). Without them, the application cannot distinguish between HTTP and HTTPS or know the real client IP.

**Independent Test**: Can be tested by making requests through NGINX and inspecting the headers received by the Astro application to verify `X-Forwarded-For`, `X-Forwarded-Proto`, and `X-Forwarded-Host` are present and accurate.

**Acceptance Scenarios**:

1. **Given** a client makes a request through NGINX, **When** the request reaches the Astro container, **Then** the request includes `X-Forwarded-For` with the client's IP address.
2. **Given** a client makes a request through NGINX, **When** the request reaches the Astro container, **Then** the request includes `X-Forwarded-Proto` indicating the original protocol.
3. **Given** a client makes a request through NGINX, **When** the request reaches the Astro container, **Then** the request includes `X-Forwarded-Host` with the original host name.
4. **Given** the Astro container receives a request with `X-Forwarded-*` headers that did not originate from the NGINX container, **Then** those headers are rejected or ignored.

---

### User Story 5 - Production-Optimized Astro Container Image (Priority: P3)

The Astro container image is built to be as lean as possible for production. It contains only the files and dependencies needed to run the application — no test files, fixture data, factory helpers, or development tooling. The application runs in production mode.

**Why this priority**: A lean image reduces attack surface, speeds up deployment, and avoids accidentally exposing test utilities. It is important but lower priority because the application can technically run even with extra files present.

**Independent Test**: Can be tested by inspecting the built container image to verify that test files, fixtures, and factories are absent, and that the application runs with the production environment flag.

**Acceptance Scenarios**:

1. **Given** the Astro container image is built, **When** inspecting the image filesystem, **Then** no test files (e.g., files in `tests/` directory) are present.
2. **Given** the Astro container image is built, **When** inspecting the image filesystem, **Then** no factory files (e.g., files in `tests/factories/` directory) are present.
3. **Given** the Astro container image is built, **When** inspecting the image filesystem, **Then** no fixture files (e.g., files in `tests/fixtures/` directory) are present.
4. **Given** the Astro container image is built, **When** the application starts, **Then** it runs with the production environment setting active.
5. **Given** the Astro container image is built, **When** inspecting installed dependencies, **Then** only production dependencies are installed (no devDependencies).

---

### Edge Cases

- What happens when the configured port is already in use on the host? The deployment should fail with a clear error from Docker indicating port conflict.
- What happens when the Astro application crashes inside its container? The container should restart automatically so the service recovers without manual intervention.
- What happens when NGINX starts before the Astro container is ready? NGINX should handle upstream unavailability gracefully, retrying or returning an appropriate error until the Astro container becomes available.
- What happens when the database file does not exist on first deployment? The automatic migration step (FR-019) creates the database and applies all migrations before the application starts serving requests.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The repository MUST contain a Docker Compose configuration file at the repository root that defines all services required to run the application.
- **FR-002**: Running the deployment command MUST start both an NGINX container and an Astro (Node) container.
- **FR-003**: The NGINX container MUST serve as the sole public-facing entry point for the application.
- **FR-004**: The NGINX container MUST compress responses using gzip for clients that support it.
- **FR-005**: ~~The NGINX container MUST compress responses using Brotli for clients that support it.~~ **Removed** — Brotli requires compiling a custom NGINX module from source, which is fragile. gzip (FR-004) provides sufficient compression.
- **FR-006**: HTTP/2 is out of scope for NGINX; it is the responsibility of the upstream TLS terminator. NGINX MUST serve plain HTTP only.
- **FR-007**: The NGINX container MUST forward `X-Forwarded-For`, `X-Forwarded-Proto`, and `X-Forwarded-Host` headers to the Astro container on every proxied request.
- **FR-008**: The NGINX container's public-facing port MUST be configurable via an environment variable.
- **FR-009**: The NGINX container MUST default to port 80 when no environment variable is provided.
- **FR-010**: The Astro container MUST run the application with the production environment flag set.
- **FR-011**: The Astro container MUST NOT be accessible from outside the Docker network.
- **FR-012**: The Astro container MUST trust `X-Forwarded-*` headers only from the NGINX container within the Docker network.
- **FR-013**: The Astro container MUST reject or ignore `X-Forwarded-*` headers that do not originate from the NGINX container.
- **FR-014**: The Astro container image MUST NOT include test files, fixture data, or factory helpers.
- **FR-015**: The Astro container image MUST include only production dependencies (no devDependencies).
- **FR-016**: The Astro container image MUST contain only the built application artifacts, production dependencies, and runtime — no source code, build tooling, or development files beyond what is required to serve the application.
- **FR-017**: The Astro container MUST restart automatically if the application process crashes.
- **FR-018**: The database storage MUST be persisted outside the container so data survives container restarts and redeployments.
- **FR-019**: The Astro container MUST automatically run database migrations on every startup. Migrations MUST be idempotent so repeated runs produce no errors or side effects.

### Key Entities

- **NGINX Container**: The public-facing reverse proxy responsible for compression, header forwarding, and shielding the application container from direct external access.
- **Astro Container**: The application runtime running the Astro/Node server in production mode, accessible only through the internal Docker network.
- **Docker Network**: An internal network connecting the two containers, isolating the Astro container from external traffic.
- **Database Volume**: A persistent storage volume that preserves the SQLite database file across container lifecycles.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The application is fully operational and serving pages correctly within 60 seconds of running the deployment command.
- **SC-002**: Compressible responses (HTML, CSS, JavaScript) are served with gzip encoding, reducing transfer size by at least 50% compared to uncompressed responses.
- **SC-003**: The application is accessible on the operator-configured port and on the default port when no configuration is provided.
- **SC-004**: Direct connection attempts to the Astro container from outside the Docker network are refused 100% of the time.
- **SC-005**: All proxied requests contain accurate `X-Forwarded-For`, `X-Forwarded-Proto`, and `X-Forwarded-Host` headers when they reach the Astro application.
- **SC-006**: The production container image contains zero test, fixture, or factory files.
- **SC-007**: Application data (database) persists across container restarts and redeployments with zero data loss.
- **SC-008**: The application automatically recovers from a container crash without manual intervention.

## Assumptions

- The deployment targets a Linux-based host with Docker and Docker Compose installed.
- TLS termination is always handled upstream (e.g., via a cloud load balancer, Cloudflare, or a separate reverse proxy). NGINX only handles plain HTTP. HTTP/2 is the responsibility of the upstream TLS terminator, not this deployment.
- The SQLite database file is stored in a Docker volume or bind mount so it persists across container lifecycles.
- The default port of 80 is a reasonable choice for a web application when no port is explicitly configured.
- The Astro standalone Node server listens on port 4321 (Astro's default) inside the container.
- Database migrations run automatically on every Astro container startup as part of the container entrypoint. The constitution requires `npm run migrate` to be idempotent, making repeated runs safe.
