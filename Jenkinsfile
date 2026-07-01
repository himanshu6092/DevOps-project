pipeline {
    agent any

    environment {
        DOCKERHUB_USERNAME = 'himanshusunilvarshney'
        BACKEND_IMAGE = "${himanshusunilvarshney}/medibook-backend"
        FRONTEND_IMAGE = "${himanshusunilvarshney}/medibook-frontend"
    }

    stages {

        stage('Clone Repository') {
            steps {
                echo 'Cloning MediBook repository...'
                checkout scm
            }
        }

        stage('Build Backend Image') {
            steps {
                echo 'Building backend Docker image...'
                dir('backend') {
                    sh "docker build -t ${BACKEND_IMAGE}:latest ."
                }
            }
        }

        stage('Build Frontend Image') {
            steps {
                echo 'Building frontend Docker image...'
                dir('frontend') {
                    sh "docker build -t ${FRONTEND_IMAGE}:latest ."
                }
            }
        }

        stage('Push to Docker Hub') {
            steps {
                echo 'Pushing images to Docker Hub...'
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-credentials',
                    usernameVariable: 'DOCKER_USER',
                    passwordVariable: 'DOCKER_PASS'
                )]) {
                    sh "echo $DOCKER_PASS | docker login -u $DOCKER_USER --password-stdin"
                    sh "docker push ${BACKEND_IMAGE}:latest"
                    sh "docker push ${FRONTEND_IMAGE}:latest"
                }
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                echo 'Deploying to Kubernetes...'
                sh "kubectl apply -f k8s/secrets.yaml"
                sh "kubectl apply -f k8s/backend-deployment.yaml"
                sh "kubectl apply -f k8s/frontend-deployment.yaml"
                sh "kubectl rollout restart deployment/medibook-backend"
                sh "kubectl rollout restart deployment/medibook-frontend"
            }
        }

        stage('Verify Deployment') {
            steps {
                echo 'Verifying deployment...'
                sh "kubectl get pods"
                sh "kubectl get services"
            }
        }
    }

    post {
        success {
            echo '✅ MediBook deployed successfully!'
        }
        failure {
            echo '❌ Deployment failed. Check the logs above.'
        }
    }
}