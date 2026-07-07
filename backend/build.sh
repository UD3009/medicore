#!/usr/bin/env bash
# Backend build script (Render/Heroku-style)
set -o errexit
pip install -r requirements.txt
python manage.py collectstatic --no-input
python manage.py migrate
python manage.py seed_demo
