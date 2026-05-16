.PHONY: dev prod logs stop db-shell backend-shell

dev:
	docker-compose up -d postgres
	@echo "PostgreSQL started. Run backend and frontend manually:"
	@echo "  cd apps/backend && npm run start:dev"
	@echo "  cd apps/frontend && npm run dev"

prod:
	docker-compose -f docker-compose.prod.yml up -d --build

logs:
	docker-compose -f docker-compose.prod.yml logs -f

stop:
	docker-compose -f docker-compose.prod.yml down

db-shell:
	docker-compose exec postgres psql -U user -d trading_bot

backend-shell:
	docker-compose exec backend sh
