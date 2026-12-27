## Setup And Custom-Deployment 🔧

1. To Get Started, Fork this repository to your GitHub account:
2. Clone the forked repo from your account using:

   ```bash
     git clone https://github.com/<your-username>/home.git
   ```

3. Open in editor and edit [src/editable-stuff/configurations.json](./src/editable-stuff/configurations.json) file.
4. Add your resume as <resume.pdf> in place of [src/editable-stuff/resume.pdf](./src/editable-stuff/)
5. Edit [title](./public/index.html#L34) and meta [description](./public/index.html#L13) in [public/index.html](./public/index.html).
6. Change URL in [package.json](./package.json) file:

   ```json
     "homepage": "https://<your-username>.github.io"
   ```

7. In your repository, named \<your-username>.github.io, open Settings > Pages and choose "GitHub Actions" as the source.
8. Push to `main`: the workflow [deploy.yml](../.github/workflows/deploy.yml) builds and publishes the website.
9. Congrats your site is up and running. To see it live, visit:

   ```https
     https://<your-username>.github.io
   ```

Facing issues? Feel free to contact at hashirshoaeb@gmail.com.
