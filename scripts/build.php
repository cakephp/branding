<?php
declare(strict_types=1);

// Maintenance only. The gallery and the hosted site use static files.
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

const ROOT = __DIR__ . '/..';
const THEMES = [
    'light' => ['cake' => '#D43D44', 'letters' => '#191819', 'accent' => 'day'],
    'dark' => ['cake' => '#EF666D', 'letters' => '#FFFFFF', 'accent' => 'night'],
];

function readFileContents(string $path): string
{
    $contents = file_get_contents(ROOT . '/' . $path);
    if ($contents === false) {
        throw new RuntimeException("Cannot read $path");
    }

    return $contents;
}

function previewCell(string $path, string $description, int $height): string
{
    $alt = htmlspecialchars($description, ENT_QUOTES, 'UTF-8');

    return <<<HTML
        <td align="center">
          <a href="concepts/light/{$path}"><picture>
            <source media="(prefers-color-scheme: dark)" srcset="concepts/dark/{$path}">
            <img src="concepts/light/{$path}" height="{$height}" alt="{$alt}">
          </picture></a>
        </td>
    HTML;
}

function colourVersions(string $path, string $swatch): array
{
    $master = readFileContents("concepts/$path");
    $versions = [];
    foreach (THEMES as $theme => $base) {
        $property = $base['accent'];
        if (!preg_match("/--$property\\s*:\\s*(#[0-9a-f]{6})\\b/i", $swatch, $match)) {
            throw new RuntimeException("Missing --$property colour for $path");
        }
        $colours = ['cake' => $base['cake'], 'flavour' => $match[1]];
        if (str_ends_with($path, '-lockup.svg')) {
            $colours['letters'] = $base['letters'];
        }

        $svg = $master;
        foreach ($colours as $group => $colour) {
            $svg = str_replace(
                'id="' . $group . '" fill="#171616"',
                'id="' . $group . '" fill="' . $colour . '"',
                $svg,
                $count,
            );
            if ($count !== 1) {
                throw new RuntimeException("$path needs one monochrome $group group");
            }
        }
        $versions["concepts/$theme/$path"] = $svg;
    }

    return $versions;
}

function renderAssets(DOMDocument $gallery): array
{
    $files = [];
    $table = [
        '<table>',
        '  <tr><th>Project</th><th>Variation</th><th>Symbol</th><th>Full logo</th></tr>',
    ];
    $xpath = new DOMXPath($gallery);
    foreach ($gallery->getElementsByTagName('section') as $section) {
        $project = trim($xpath->evaluate('string(.//h2)', $section));
        $flavour = $xpath->query('.//span[@class="flavour"]', $section)->item(0);
        $cards = $section->getElementsByTagName('article');
        if (!$flavour || !$project || !$cards->length) {
            throw new RuntimeException('Each project needs a title, flavour and at least one card.');
        }

        foreach ($cards as $index => $card) {
            $label = trim($xpath->evaluate('string(.//h3)', $card));
            $links = $card->getElementsByTagName('a');
            $symbol = $xpath->evaluate('string(.//img/@src)', $card);
            $pattern = '~^concepts/dark/([a-z0-9-]+/[a-z0-9-]+)\.svg$~';
            if (!$label || $links->length !== 2 || !preg_match($pattern, $symbol, $match)) {
                throw new RuntimeException("Invalid gallery card for $project $label");
            }
            $stem = $match[1];
            $table[] = '  <tr>';
            if ($index === 0) {
                $table[] = sprintf(
                    '    <td rowspan="%d"><strong>%s</strong><br>%s</td>',
                    $cards->length,
                    htmlspecialchars($project),
                    htmlspecialchars($flavour->textContent),
                );
            }
            $table[] = '    <td>' . htmlspecialchars($label) . '</td>';

            foreach (['.svg', '-lockup.svg'] as $i => $extension) {
                $path = $stem . $extension;
                $link = $links->item($i);
                $src = $xpath->evaluate('string(.//img/@src)', $link);
                if ($src !== "concepts/dark/$path" || $link->getAttribute('href') !== $src || isset($files[$src])) {
                    throw new RuntimeException("Check gallery links for $project $label ($path)");
                }
                $files += colourVersions($path, $flavour->getAttribute('style'));
                $kind = $i === 0 ? 'symbol' : 'full logo';
                $table[] = previewCell($path, "$project · $label · $kind", $i === 0 ? 48 : 40);
            }
            $table[] = '  </tr>';
        }
    }
    $table[] = '</table>';

    $files['README.md'] = updateReadme($table);

    return $files;
}

function checkForOrphans(array $files): void
{
    foreach (['concepts', 'concepts/light', 'concepts/dark'] as $directory) {
        $prefix = ROOT . '/' . $directory . '/';
        foreach (glob($prefix . '*/*.svg') as $file) {
            $path = substr($file, strlen($prefix));
            if (!isset($files["concepts/dark/$path"])) {
                throw new RuntimeException("No gallery entry for $directory/$path");
            }
        }
    }
}

function updateReadme(array $table): string
{
    $readme = readFileContents('README.md');
    $start = '<!-- gallery:start -->';
    $end = '<!-- gallery:end -->';
    $from = strpos($readme, $start);
    $to = strpos($readme, $end);
    if ($from === false || $to === false || $from >= $to) {
        throw new RuntimeException('Missing or misplaced gallery markers in README.md');
    }
    return substr($readme, 0, $from + strlen($start)) . "\n"
        . implode("\n", $table) . "\n" . substr($readme, $to);
}

try {
    $check = in_array('--check', $argv, true);
    $gallery = new DOMDocument();
    $gallery->loadHTML(readFileContents('index.html'), LIBXML_NOERROR | LIBXML_NONET);
    $changed = 0;
    $files = renderAssets($gallery);
    checkForOrphans($files);
    foreach ($files as $path => $contents) {
        $file = ROOT . '/' . $path;
        if (is_file($file) && readFileContents($path) === $contents) {
            continue;
        }
        $changed++;
        if ($check) {
            fwrite(STDERR, "Out of date: $path\n");
            continue;
        }
        if (!is_dir(dirname($file)) && !mkdir(dirname($file), 0755, true)) {
            throw new RuntimeException("Cannot create directory for $path");
        }
        if (file_put_contents($file, $contents) === false) {
            throw new RuntimeException("Cannot write $path");
        }
    }
    if ($check && $changed) {
        throw new RuntimeException('Run php scripts/build.php to regenerate the previews.');
    }
    echo $changed ? "Files updated: $changed\n" : "Artwork and README are up to date.\n";
} catch (RuntimeException $error) {
    fwrite(STDERR, $error->getMessage() . "\n");
    exit(1);
}
