// Playwright tests against a fresh Gitea in Docker.
// Agent requirements: Docker + plugins "Docker Pipeline", "Credentials Binding", "JUnit".
// Jenkins credentials (kind "Secret text") with the values from .env:
//   gitea-home-page-url          -> HOME_PAGE_URL
//   gitea-registration-page-url  -> REGISTRATION_PAGE_URL
pipeline {
  agent any

  options {
    timeout(time: 60, unit: 'MINUTES')
    disableConcurrentBuilds()
  }

  environment {
    GITEA_IMAGE = 'gitea/gitea:28.3.0'
    PLAYWRIGHT_IMAGE = 'mcr.microsoft.com/playwright:v1.61.1-noble' // keep in sync with @playwright/test
    CI = 'true'
    HOME_PAGE_URL = credentials('gitea-home-page-url')
    REGISTRATION_PAGE_URL = credentials('gitea-registration-page-url')
  }

  stages {
    stage('Start Gitea') {
      steps {
        script {
          // Unique per build so parallel jobs on one agent do not clash
          env.GITEA_CONTAINER = "gitea-${env.BUILD_TAG}".replaceAll('[^a-zA-Z0-9_.-]', '-')
        }
        sh 'docker run -d --name "$GITEA_CONTAINER" "$GITEA_IMAGE"'
      }
    }

    stage('Wait for Gitea') {
      steps {
        sh '''
          for i in $(seq 1 60); do
            if docker exec "$GITEA_CONTAINER" curl -sf -o /dev/null http://localhost:3000/; then
              echo "Gitea is up"
              exit 0
            fi
            sleep 2
          done
          echo "Gitea did not start in 120s"
          exit 1
        '''
      }
    }

    stage('Run Playwright tests') {
      agent {
        docker {
          image "${env.PLAYWRIGHT_IMAGE}"
          // Share Gitea's network namespace: tests reach it at http://localhost:3000 (baseURL)
          args "--network container:${env.GITEA_CONTAINER} --ipc=host"
          reuseNode true
        }
      }
      environment {
        npm_config_cache = "${WORKSPACE}/.npm"
        PLAYWRIGHT_JUNIT_OUTPUT_NAME = 'test-results/junit.xml'
      }
      steps {
        sh 'npm ci'
        sh 'npx playwright test --reporter=list,html,junit'
      }
    }
  }

  post {
    always {
      junit allowEmptyResults: true, testResults: 'test-results/junit.xml'
      archiveArtifacts artifacts: 'playwright-report/**', allowEmptyArchive: true
    }
    failure {
      sh 'docker logs "$GITEA_CONTAINER" || true'
    }
    cleanup {
      sh 'docker rm -f "$GITEA_CONTAINER" || true'
    }
  }
}
