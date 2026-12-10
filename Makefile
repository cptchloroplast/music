PIO := .venv/bin/pio
PROJECT ?= four-gang
ENV ?=
PORT ?=

PROJECT_FLAG := -d projects/$(PROJECT)
ENV_FLAG := $(if $(ENV),-e $(ENV),)
PORT_FLAG := $(if $(PORT),--upload-port $(PORT),)
MONITOR_PORT_FLAG := $(if $(PORT),--port $(PORT),)

.PHONY: build upload monitor devices clean test validate-diagram

build:
	$(PIO) run $(PROJECT_FLAG) $(ENV_FLAG)

upload:
	$(PIO) run $(PROJECT_FLAG) $(ENV_FLAG) -t upload $(PORT_FLAG)

monitor:
	$(PIO) device monitor $(PROJECT_FLAG) $(MONITOR_PORT_FLAG)

devices:
	$(PIO) device list

clean:
	$(PIO) run $(PROJECT_FLAG) $(ENV_FLAG) -t clean

test:
	$(PIO) test -e native

validate-diagram:
	python3 scripts/validate_diagram.py
