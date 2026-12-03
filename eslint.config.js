const { defineConfig } = require('eslint/config');
const expo = require('eslint-config-expo/flat');
module.exports = defineConfig([expo,{ignores:['dist/**','supabase/functions/**','node_modules/**','evidence/**']},{rules:{'react/no-unescaped-entities':'off','@typescript-eslint/no-unused-vars':'warn'}}]);
