# Duplicate Files Cleanup Report

## Summary
- Total duplicate sets analyzed: 1077
- Files safe to remove: 223
- Files needing review: 1528

## Safe to Remove
These files can be safely removed as they are:
- Package metadata files in virtual environments
- Compiled Python files
- Cache files
- Node modules duplicates

Files:
- nlp_backend/venv/Lib/site-packages/en_core_web_sm-3.6.0.dist-info/LICENSE
- nlp_backend/venv/Lib/site-packages/en_core_web_sm/en_core_web_sm-3.6.0/LICENSE
- nlp_backend/venv/Lib/site-packages/sniffio-1.3.1.dist-info/METADATA
- venv/Lib/site-packages/sniffio-1.3.1.dist-info/METADATA
- nlp_backend/venv/Lib/site-packages/anyio-4.8.0.dist-info/METADATA
- venv/Lib/site-packages/anyio-4.8.0.dist-info/METADATA
- nlp_backend/venv/Lib/site-packages/markdown_it_py-3.0.0.dist-info/WHEEL
- nlp_backend/venv/Lib/site-packages/mdurl-0.1.2.dist-info/WHEEL
- nlp_backend/venv/Lib/site-packages/confection-0.1.5.dist-info/WHEEL
- nlp_backend/venv/Lib/site-packages/requests-2.32.3.dist-info/WHEEL
... and 213 more

## Needs Review
These files should be manually reviewed before removal:
- Original: nlp_backend/venv/Lib/site-packages/setuptools/cli-32.exe
  Duplicate: nlp_backend/venv/Lib/site-packages/setuptools/cli.exe

- Original: nlp_backend/venv/Lib/site-packages/anyio/abc/_testing.py
  Duplicate: venv/Lib/site-packages/anyio/abc/_testing.py

- Original: nlp_backend/venv/Lib/site-packages/dotenv/__init__.py
  Duplicate: venv/Lib/site-packages/dotenv/__init__.py

- Original: nlp_backend/venv/Lib/site-packages/fastapi/security/http.py
  Duplicate: venv/Lib/site-packages/fastapi/security/http.py

- Original: nlp_backend/venv/Lib/site-packages/pydantic/parse.py
  Duplicate: venv/Lib/site-packages/pydantic/parse.py

- Original: nlp_backend/venv/Lib/site-packages/colorama-0.4.6.dist-info/licenses/LICENSE.txt
  Duplicate: venv/Lib/site-packages/colorama-0.4.6.dist-info/licenses/LICENSE.txt

- Original: __tests__/fixtures/large-domains.json
  Duplicate: test-data/large-domains.json

- Original: nlp_backend/venv/Lib/site-packages/pydantic/v1/generics.py
  Duplicate: venv/Lib/site-packages/pydantic/v1/generics.py

- Original: nlp_backend/venv/Lib/site-packages/starlette/middleware/base.py
  Duplicate: venv/Lib/site-packages/starlette/middleware/base.py

- Original: nlp_backend/venv/Lib/site-packages/pydantic/_internal/_generate_schema.py
  Duplicate: venv/Lib/site-packages/pydantic/_internal/_generate_schema.py

... and 1518 more pairs

## Cleanup Actions
*This was a dry run. No files were actually removed.*