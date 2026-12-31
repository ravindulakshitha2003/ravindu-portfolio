# Use Node.js 22 on Alpine Linux to build the React application.
FROM node:22-alpine AS build

# Set the working directory inside the build container.
WORKDIR /app

# Copy the package manifests first so Docker can cache dependency installation.
COPY package.json package-lock.json ./

# Install the exact dependency versions recorded in the lockfile.
RUN npm ci

# Copy the application source, configuration, and public assets.
COPY . .

# Check TypeScript types and compile the production website into dist/.
RUN npm run typecheck && npm run build

# Start a smaller runtime image with the Nginx web server.
FROM nginx:alpine

# Copy only the compiled website, including the admin page, into Nginx's web root.
COPY --from=build /app/dist/ /usr/share/nginx/html/

# Document the HTTP port used by Nginx.
EXPOSE 80

# Keep Nginx running in the foreground so the container stays active.
CMD ["nginx", "-g", "daemon off;"]
