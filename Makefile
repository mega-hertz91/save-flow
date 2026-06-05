// Init databases
init-db:
	docker compose exec psql - U safeflow -p safeflow < sql.script