# Fiberhome Simple Metrics

Fiberhome Simple Metrics is a straightforward API service designed to expose key metrics from your Fiberhome OLT-based home router for monitoring with tools like Prometheus and Grafana. Get clear insights into your router's performance and status with ease.

## 🛠️ Getting Started

**Prerequisites**

Ensure you have the following installed on your system:

- Docker
- Docker Compose

**1. Configuration**

Before running the service, you need to configure your router's connection details in the [`fiberhome.yml`](./config/fiberhome.yml) file located at ./config/fiberhome.yml.

Open the file and modify the values under the services section:

```yml
services:
  # Default credentials
  - identify: "FiberhomeRouter" # A unique name for your router instance
    host: "192.168.1.1"        # Your router's IP address
    username: "user"           # Router login username
    password: "user1234"       # Router login password
```

> [!NOTE]
> Be sure to change the default username and password to your actual router credentials.

**2. Running the Application**

**A. Development Version (Quick Start)**

The development version uses the provided docker-compose-dev.yml file, which is convenient for initial testing and setup.

```bash
docker compose -f ./docker-compose-dev.yml up -d
```

Wait for the process to complete. The service, along with Prometheus and Grafana, will be automatically set up and running in the background.

**B. Recommended Standard Version (Production)**

For a cleaner, production-ready deployment, build the Docker image first.

1. **Build the Image:**

   ```bash
   docker build -t ernestoyoofi/fiberhome-metrics:latest .
   # OR (using your own Docker Hub username)
   docker build -t <username>/fiberhome-metrics:latest .
   ```

2. **Modify and Run with Docker Compose:** Before running, you may want to modify the services and port mapping in the standard [docker-compose.yml](./docker-compose.yml) file.

   Once satisfied, execute:

   ```bash
   docker compose up -d
   ```

**After successfully running the Docker stack:**

Access Grafana: Open your web browser and navigate to http://localhost:3500 (or the port you configured).

Check Metrics Endpoint: The Fiberhome Metrics API endpoint should be available at `http://localhost:<PORT>/metrics`. This is the endpoint you will configure in Prometheus for scraping.

The screenshot below illustrates how the metrics are visualized in Grafana:

![Image](./docs/img/result-monitoring-grafana.png)

## 🤝 Contributing

Contributions are welcome! If you have suggestions for new metrics, feature enhancements, or bug fixes, please feel free to open an issue or submit a Pull Request.
