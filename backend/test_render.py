import json
import asyncio
from jinja2 import Environment, FileSystemLoader
import subprocess
import os

env = Environment(loader=FileSystemLoader('templates'))
template = env.get_template('modern_serif.tex.j2')

settings = {
    "font_size": "11pt",
    "paper_size": "a4paper",
    "margins": "1in",
    "primary_color": "#2563EB",
    "font_family": "inter",
    "bullet_style": "square"
}
personal = {"name": "Test User"}
sections = []

latex_code = template.render(
    personal=personal,
    sections=sections,
    settings=settings
)

with open("test.tex", "w") as f:
    f.write(latex_code)

print("Compiling...")
result = subprocess.run(["tectonic", "test.tex"], capture_output=True, text=True)
if result.returncode != 0:
    print("ERROR:")
    print(result.stderr)
else:
    print("SUCCESS")
