# Task Manager Fullstack

Projeto de aprendizagem com React, Node.js, PostgreSQL e Docker Compose.

## Funcionalidades

- Criar tarefas com título e descrição.
- Listar tarefas.
- Concluir e reabrir tarefas.
- Eliminar tarefas.
- Mostrar totais de tarefas.
- Guardar dados em PostgreSQL.

## Arquitetura

Navegador → Nginx/React → Express API → PostgreSQL

## Executar

Com o Docker instalado e em execução:

```bash
docker compose up --build
```

Abrir http://localhost:3000

## Verificar o backend

http://localhost:8000/health
http://localhost:8000/ready

## Parar

```bash
docker compose down
```

## Limitações

Projeto de aprendizagem, sem autenticação.
As credenciais do Compose são apenas para uso local.
Kubernetes, Terraform e CI/CD serão adicionados numa etapa posterior.
