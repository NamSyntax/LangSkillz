.PHONY: help install dev db-stop check test test-db build e2e verify

help:
	@printf '%s\n' 'make install  Install pinned web dependencies' \
		'make dev      Start PostgreSQL, migrate, seed and serve LearnSkillz' \
		'make verify   Check types, run all tests and build the release' \
		'make db-stop  Stop the local PostgreSQL server and keep its data'

install:
	cd web && pnpm install --frozen-lockfile

dev:
	cd web && pnpm dev

db-stop:
	cd web && pnpm db:stop

check:
	cd web && pnpm exec prettier --check . && pnpm check

test:
	cd web && pnpm test

# Use an explicit test database or the private Linux socket. Never default to DATABASE_URL.
test-db:
	cd web && \
	if [ -z "$$PRACTICE_TEST_DATABASE_URL" ]; then \
		pnpm db:start || exit 1; \
		socket=$$(node -p "encodeURIComponent(process.cwd()+'/.local')") || exit 1; \
		export PRACTICE_TEST_DATABASE_URL="postgresql://learnskillz@localhost:5489/postgres?host=$$socket"; \
	fi && pnpm test

build:
	cd web && pnpm build

e2e:
	cd web && if [ -z "$$PRACTICE_TEST_DATABASE_URL" ]; then pnpm db:start; fi && pnpm test:e2e

# Run in sequence even with make -j. SvelteKit sync and build write generated types.
verify:
	$(MAKE) check
	$(MAKE) test-db
	$(MAKE) build
	$(MAKE) e2e
