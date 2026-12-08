# Quick-Start Guide (Windows & macOS)

This guide walks you through running the translation notebooks locally for the first time using **VS Code** and **`uv`** on **Windows** or **macOS**. You do not need to have Python installed beforehand—`uv` downloads and manages Python for you.

Steps without a platform label apply to both Windows and macOS.

---

## 1. Install VS Code, extensions, and `uv`

1. **Install VS Code** from the [official VS Code download page](https://code.visualstudio.com/download).
   - **Windows:** Keep the default **"Add to PATH"** option checked during installation so the `code` command works in PowerShell.
   - **macOS:** Drag **Visual Studio Code.app** into your **Applications** folder.
2. **Install two Microsoft extensions in VS Code.** Open VS Code, click the **Extensions** icon in the left sidebar (`Ctrl+Shift+X` on Windows / `Cmd+Shift+X` on macOS), and install:
   - [Python (Microsoft)](https://marketplace.visualstudio.com/items?itemName=ms-python.python)
   - [Jupyter (Microsoft)](https://marketplace.visualstudio.com/items?itemName=ms-toolsai.jupyter)
3. **Install `uv`** using the [official `uv` installation instructions](https://docs.astral.sh/uv/getting-started/installation/):
   - **Windows (PowerShell):** Open **PowerShell** and run:
     ```powershell
     powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
     ```
   - **macOS (Terminal):** Open **Terminal** and run:
     ```zsh
     curl -LsSf https://astral.sh/uv/install.sh | sh
     ```
4. **Verify `uv`.** Close and reopen your terminal (and VS Code if it is open), then run:
   ```shell
   uv --version
   ```
   You should see a version number such as `uv 0.x.x`.

---

## 2. Download the repository and open your workflow folder

1. Open the GitHub repository: <https://github.com/basicsofthebible/resources>.
2. Click the green **Code** button → **Download ZIP**.
3. Extract the ZIP to a normal local folder (for example, inside `Documents`). Avoid cloud-synced folders such as OneDrive or iCloud Drive if you plan to run large checkpointed jobs.
4. In VS Code, choose **File → Open Folder...** and open the **specific workflow folder** you want to run—not the top-level repository folder:

| Workflow | Folder to open in VS Code | Details |
| --- | --- | --- |
| PowerPoint (`.pptx`) | `workflows/translation/pptx` | [`pptx/README.md`](pptx/README.md) |
| Word (`.docx`) | `workflows/translation/word` | [`word/README.md`](word/README.md) |
| SVG translation | `workflows/translation/svg/bst`, `workflows/translation/svg/tbe`, or `workflows/translation/svg/rev` | [`svg/README.md`](svg/README.md) |
| SVG Chinese converter (offline) | `workflows/translation/svg/chinese_converter` | [`svg/chinese_converter/README.md`](svg/chinese_converter/README.md) |

Opening the exact workflow folder ensures notebooks find their helper code, input folders, and `.env` files automatically.

---

## 3. Create `.venv`, install packages, and select the kernel

Open VS Code's integrated terminal (**Terminal → New Terminal**). Confirm the terminal prompt is inside the workflow folder you opened in Step 2.

> **Note:** These workflows do not use `pyproject.toml` or `uv sync`. Instead, create a local `.venv` in the workflow folder and install packages with `uv pip install`.

Run the commands for your chosen workflow:

### PowerPoint (`pptx/`)
[`pptx/README.md`](pptx/README.md) documents `pip` commands for Python 3.11 and [`pptx/requirements.txt`](pptx/requirements.txt). The `uv` equivalent for VS Code is:

```shell
uv venv --python 3.11
uv pip install -r requirements.txt ipykernel
```

Add the live provider SDKs only when you are ready to run live API stages:

```shell
uv pip install google-genai openai
# Optional, only if using Claude fallback:
uv pip install anthropic
```

### Word (`word/`)
See [`word/README.md`](word/README.md) and [`word/requirements.txt`](word/requirements.txt) (which includes `ipykernel`, offline/helper dependencies, and `tiktoken` so the helper does not attempt a runtime `pip` install):

```shell
uv venv --python 3.11
uv pip install -r requirements.txt
```

Add the live-provider SDKs needed for the translation, evaluation, and optional fallback notebooks:

```shell
uv pip install google-genai openai anthropic
```

### SVG translation (`svg/bst/`, `svg/tbe/`, or `svg/rev/`)
Each LLM SVG subfolder includes its own `requirements.txt` ([`svg/bst/requirements.txt`](svg/bst/requirements.txt), [`svg/tbe/requirements.txt`](svg/tbe/requirements.txt), [`svg/rev/requirements.txt`](svg/rev/requirements.txt)) with `ipykernel` and all offline/export dependencies. Inside the SVG subfolder you opened, run:

```shell
uv venv --python 3.11
uv pip install -r requirements.txt
```

For live Gemini translation (`01_translate_svg.ipynb`), also install the Gemini SDK:

```shell
uv pip install google-genai
```

### SVG Chinese converter (`svg/chinese_converter/`)
[`svg/chinese_converter/README.md`](svg/chinese_converter/README.md) documents `pip` commands for Python 3.11 and [`svg/chinese_converter/requirements.txt`](svg/chinese_converter/requirements.txt) (which already includes `ipykernel`). The `uv` equivalent is:

```shell
uv venv --python 3.11
uv pip install -r requirements.txt
```

### Select the `.venv` kernel in VS Code

1. Open a notebook (`.ipynb`) in the Explorer sidebar.
2. Click **Select Kernel** in the top-right corner of the notebook editor.
3. Choose **Python Environments...** and select the **`.venv`** inside your current workflow folder (shown with `.venv\Scripts\python.exe` on Windows or `.venv/bin/python` on macOS).

---

## 4. Run your first notebook (offline check first)

Run notebooks **from the top, one cell at a time**: click the first code cell and press `Shift+Enter` (or click the **▶ Run Cell** button) and check its output before running the next cell. Avoid clicking **Run All** on a live-API notebook until you have reviewed its settings and execution flags.

| Workflow | Notebook to open first | Offline first step & bundled sample | Suggested small first translation |
| --- | --- | --- | --- |
| **PowerPoint** (`pptx/`) | [`pptx_workflow.ipynb`](pptx/pptx_workflow.ipynb) | Keep all six execution flags `False` and `write_reports=False` (saved defaults). Runs offline extraction, QC, and plan preview on the bundled 50-slide [`Help_I_Dont_Understand_The_Bible.pptx`](pptx/pptx_files/Help_I_Dont_Understand_The_Bible.pptx). | Run a complete first translation on the bundled 6-slide [`examples/stage1_sample.pptx`](pptx/examples/stage1_sample.pptx) (see details below). |
| **Word** (`word/`) | [`0_word_llm_translation_workflow_parse_and_batch_docx.ipynb`](word/0_word_llm_translation_workflow_parse_and_batch_docx.ipynb) | Runs completely offline on the bundled [`custom_word_styles_example.docx`](word/word_files/custom_word_styles_example.docx) (`default_word_styles_example.docx` is also bundled). | Place a short 1–2 page `.docx` in `word_files/`, set `docxfilename` in Notebook `0`, then run [`1_primary_translation.ipynb`](word/1_primary_translation.ipynb). Continue through Notebooks `2`–`6` in order (`2` is only needed if batches fail). |
| **SVG translation** (`svg/bst/`, `svg/tbe/`, `svg/rev/`) | `00_open_and_inspect_svg.ipynb` | Runs completely offline on the bundled SVGs in each folder's `svg_source_files/`. | `00_open_and_inspect_svg.ipynb` loads every `.svg` directly in `svg_source_files/`. To try one small SVG while keeping the bundled examples, either temporarily move the other bundled `.svg` files into a subfolder such as `svg_source_files/backup/` (subfolders are ignored) or filter `svg_paths` in cell 2 to a single file before running `01_translate_svg.ipynb` (and `02_finalize_bible_reference_abbreviations.ipynb` in `svg/rev/`). |
| **SVG Chinese converter** (`svg/chinese_converter/`) | [`svg_chinese_converter.ipynb`](svg/chinese_converter/svg_chinese_converter.ipynb) | Offline only (no API keys). No sample SVGs are bundled; create `inputs/` and add an editable Chinese `.svg` whose filename contains `simplified_chinese` (`s2t`) or `traditional_chinese` (`t2s`). | Run all cells on one Chinese SVG and inspect the generated `outputs/` and `reports/` files. |

### PowerPoint: complete first translation with `stage1_sample.pptx`

The bundled 6-slide [`examples/stage1_sample.pptx`](pptx/examples/stage1_sample.pptx) (15 total units: 12 translatable, 3 preserved, 1 primary batch) supports a **complete first translation** from extraction through validated `.pptx` reconstruction:

1. **Configure the run** in the Configuration cell of [`pptx_workflow.ipynb`](pptx/pptx_workflow.ipynb):
   - Keep `run_manifest_path = None` and `output_root = project_root / "outputs"`.
   - Set `input_path = project_root / "examples" / "stage1_sample.pptx"`.
   - Set `source_language` and `target_language` (for example, `"English"` and `"Traditional Chinese"`).
   - Confirm that `primary_model_name`, `evaluation_model_name`, and (if used) `fallback_model_name` match models accessible in your provider accounts.
2. **Run extraction, classification, and QC** (all offline) and confirm `Primary plan: 12 eligible units | 1 batches`.
3. **Enable and run each stage in order**, setting each execution flag back to `False` immediately after it finishes:
   1. **Primary translation (Gemini):** set `enable_primary_translation = True` (leave `primary_batch_limit = None`), run the Gemini cells, and save the printed `run.json` manifest path.
   2. **Primary evaluation (OpenAI):** set `enable_evaluation = True` (leave `evaluation_batch_limit = None`) and run the evaluation cells.
   3. **Optional Claude fallback:** only if the Claude preview reports eligible primary semantic rejections, run `enable_fallback_translation = True` followed by `enable_fallback_evaluation = True`. Otherwise skip both fallback stages.
   4. **Finalization (offline):** set `enable_finalization = True` and run the finalization cells to export the selection snapshot and CSV/Markdown reports.
   5. **Reconstruction (offline):** set `enable_reconstruction = True` and run the reconstruction cells to write and validate the translated presentation.
4. **Find the translated `.pptx`:** look in `outputs/runs/<source>__<language>__<UTC-start>__<id>/final/<source>__<language>__v001.pptx` (also linked from `RUN_SUMMARY.md` in that run folder).

> **Previewing a larger deck:** On multi-batch decks such as the bundled 50-slide presentation (9 primary batches), setting `primary_batch_limit = 1` submits only one batch as a **partial-coverage preview** rather than a complete translation. Leave `primary_batch_limit = None` when you want full coverage.

---

## 5. API keys, credentials, and billing

API keys and provider billing are only needed for the live API stages you enable. Offline steps (extraction, QC, finalization, reconstruction, and `svg/chinese_converter`) require no accounts or API keys.

### Accounts, key pages, and billing

| Provider | Needed for | Create API key | Check current billing requirements |
| --- | --- | --- | --- |
| **Google AI Studio (Gemini)** | Primary translation in PowerPoint, Word (`1`–`2`), and SVG (`01_translate_svg.ipynb`) | [Google AI Studio API keys](https://aistudio.google.com/apikey) | Google AI Studio (**Settings → Plan information**) and [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing) |
| **OpenAI** | Semantic evaluation in PowerPoint and Word (`4`–`5`) | [OpenAI Platform API keys](https://platform.openai.com/api-keys) | [OpenAI Platform Billing](https://platform.openai.com/settings/organization/billing/overview) |
| **Anthropic** | Optional Claude fallback in PowerPoint and Word (`5`) | [Anthropic Console API keys](https://platform.claude.com/keys/api-keys) | [Anthropic Console Billing](https://platform.claude.com/settings/billing) |

You only need accounts for the providers used by the stages you enable—for example, SVG translation uses only Google AI Studio, while PowerPoint and Word use Google AI Studio plus OpenAI (and Anthropic only if you run Claude fallback).

**Keep real API keys private:** never paste real keys into notebook cells, commit them to Git, or share them in chat or screenshots.

### Which credentials each workflow uses

| Workflow | Environment variable(s) | How the notebook loads them |
| --- | --- | --- |
| **PowerPoint** (`pptx/`) | `GEMINI_API_KEY` (primary), `OPENAI_API_KEY` (evaluation), `ANTHROPIC_API_KEY` (optional Claude fallback) | **Kernel environment only** — does **not** load `.env`. |
| **Word** (`word/`) | `GEMINI_API_KEY` (Notebooks 1–2), `OPENAI_API_KEY` (Notebooks 4–5), `ANTHROPIC_API_KEY` (Notebook 5) | **`.env` file** in `word/` (or kernel environment). |
| **SVG translation** (`svg/bst/`, `svg/tbe/`, `svg/rev/`) | `GEMINI_API_KEY` (`01_translate_svg.ipynb`) | **`.env` file** in that SVG subfolder (or kernel environment). |
| **SVG Chinese converter** | None | Offline. |

> **Gemini key name:** All Gemini-enabled workflows check **`GEMINI_API_KEY`** explicitly (`GOOGLE_API_KEY` alone does not satisfy the check).

### Option A: `.env` file (Word and SVG translation workflows)

Create a file named `.env` directly inside the workflow folder (`word/.env`, `svg/bst/.env`, `svg/tbe/.env`, or `svg/rev/.env`) containing only the keys for the stages you plan to run:

```dotenv
GEMINI_API_KEY=your-gemini-api-key
# Add these for Word evaluation and Claude fallback stages:
OPENAI_API_KEY=your-openai-api-key
ANTHROPIC_API_KEY=your-anthropic-api-key
```

If you create or edit `.env` while a notebook is already open, click **Restart** on the notebook toolbar so the kernel reloads it.

### Option B: Kernel environment variables (required for PowerPoint `pptx/`)

Because [`pptx_workflow.ipynb`](pptx/pptx_workflow.ipynb) does **not** read `.env`, setting variables inside VS Code's integrated terminal will **not** make them visible to the notebook kernel. Instead:

1. **Fully quit VS Code** (close all windows on Windows; press `Cmd+Q` on macOS).
2. **Open a system terminal in the `workflows/translation/pptx` folder:**
   - **Windows:** Right-click inside the `pptx` folder in File Explorer → **Open in Terminal** (or open PowerShell and `cd` into it).
   - **macOS:** Right-click the `pptx` folder in Finder → **Services → New Terminal at Folder** (or open Terminal and `cd` into it).
3. **Enter your keys interactively** (so key values are not stored in shell command history) and **launch VS Code from that same terminal**:
   - **Windows (PowerShell):**
     ```powershell
     $env:GEMINI_API_KEY = (Read-Host "GEMINI_API_KEY").Trim()
     $env:OPENAI_API_KEY = (Read-Host "OPENAI_API_KEY").Trim()
     # Optional, only if using Claude fallback:
     $env:ANTHROPIC_API_KEY = (Read-Host "ANTHROPIC_API_KEY").Trim()

     code .
     ```
   - **macOS (Terminal):**
     ```zsh
     printf "GEMINI_API_KEY: "; IFS= read -rs GEMINI_API_KEY; echo; export GEMINI_API_KEY
     printf "OPENAI_API_KEY: "; IFS= read -rs OPENAI_API_KEY; echo; export OPENAI_API_KEY
     # Optional, only if using Claude fallback:
     printf "ANTHROPIC_API_KEY: "; IFS= read -rs ANTHROPIC_API_KEY; echo; export ANTHROPIC_API_KEY

     "/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code" .
     ```
     *(If you have already installed the `code` shell command via VS Code's Command Palette → **Shell Command: Install 'code' command in PATH**, you can run `code .` instead. Avoid `open -a "Visual Studio Code"`, which may not pass shell environment variables to the kernel.)*
4. **Verify without making API calls:** With all six execution flags still `False`, run the Setup and Configuration cells in `pptx_workflow.ipynb` and check the printed `Credential status` dictionary—it reports `'present'` or `'missing'` without printing key values or contacting any provider.

---

## Troubleshooting

- **`uv` is not recognized (`uv: command not found` or not recognized as a cmdlet):** Close and reopen your terminal and VS Code so your updated `PATH` loads. On Windows, check that `%USERPROFILE%\.local\bin` is in your user `PATH`; on macOS, check `~/.local/bin` (or run `source "$HOME/.local/bin/env"`). Retry `uv --version`.
- **`.venv` does not appear in the kernel picker:** Confirm you opened the specific workflow folder containing `.venv` and installed `ipykernel` in it, then open the Command Palette (`Ctrl+Shift+P` on Windows / `Cmd+Shift+P` on macOS) and run **Developer: Reload Window**. If it still does not appear, choose **Select Kernel → Python Environments → Enter interpreter path...** and select `.venv\Scripts\python.exe` (Windows) or `.venv/bin/python` (macOS).
- **Missing API key error:**
  - **Word / SVG:** Verify the file is named `.env` (not `.env.txt`), is inside the opened workflow folder, uses exact variable names (for example, `GEMINI_API_KEY`, not `GOOGLE_API_KEY`), and restart the notebook kernel.
  - **PowerPoint (`pptx/`):** Remember it does not read `.env`. Fully quit VS Code, open a system terminal in `pptx/`, enter the keys interactively, and launch VS Code from that same window. Re-run the `Credential status` cell (with live stages disabled) to confirm `'present'`.
