<?php

declare(strict_types=1);

// RFC 2324 : une théière refuse poliment de faire du café.
http_response_code(418);
header('Content-Type: text/plain; charset=utf-8');
header('Cache-Control: no-store');

echo "418 I'm a teapot\n";
echo "Ici on sert du café, mais pas par cette porte.\n";
