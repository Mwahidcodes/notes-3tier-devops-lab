pipeline {
    agent any

    environment {
        COMPOSE_PROJECT_NAME = 'notes-3tier-devops-lab'
    }

    triggers {
        githubPush()
    }

    stages {
        stage('Checkout Code') {
            steps {
                echo 'Checking latest code from GitHub...'
                checkout scm
            }
        }

        stage('Show Files') {
            steps {
                sh 'pwd'
                sh 'ls -la'
            }
        }

        stage('Check Docker') {
            steps {
                sh 'docker --version'
                sh 'docker compose version'
            }
        }

        stage('Validate Docker Compose') {
            steps {
                sh 'docker compose config'
            }
        }

        stage('Stop Old Containers') {
            steps {
                echo 'Stopping old containers to free memory...'
                sh 'docker compose down --remove-orphans || true'
            }
        }

        stage('Build Images') {
            steps {
                echo 'Building Docker images...'
                sh 'docker compose build --progress=plain'
            }
        }

        stage('Deploy App') {
            steps {
                echo 'Starting containers...'
                sh 'docker compose up -d'
            }
        }

        stage('Show Running Containers') {
            steps {
                sh 'docker compose ps'
            }
        }

        stage('Smoke Test API') {
            steps {
                sh 'sleep 10'
                sh 'curl -f http://localhost:8081/api/notes'
            }
        }
    }

    post {
        success {
            echo 'CI/CD pipeline completed successfully.'
        }

        failure {
            echo 'Pipeline failed. Check console output.'
        }
    }
}