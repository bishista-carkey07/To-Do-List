document.addEventListener('DOMContentLoaded', () => {
    // Basic auth check
    fetch('auth/check_auth.php')
        .then(res => res.json())
        .then(data => {
            if (data.authenticated) {
                window.location.href = 'dashboard.php';
            }
        });

    let isLogin = true;
    const form = document.getElementById('auth-form');
    const title = document.getElementById('auth-title');
    const subtitle = document.getElementById('auth-subtitle');
    const submitBtn = document.getElementById('auth-submit');
    const toggleLink = document.getElementById('toggle-link');
    const toggleText = document.getElementById('toggle-text');
    const nameGroup = document.getElementById('name-group');
    const msgContainer = document.getElementById('message-container');

    toggleLink.addEventListener('click', (e) => {
        e.preventDefault();
        isLogin = !isLogin;
        
        msgContainer.className = 'hidden';
        
        if (isLogin) {
            title.textContent = 'Welcome Back';
            subtitle.textContent = 'Log in to manage your tasks';
            nameGroup.classList.add('hidden');
            submitBtn.textContent = 'Log In';
            toggleText.textContent = "Don't have an account?";
            toggleLink.textContent = 'Sign up';
            document.getElementById('name').removeAttribute('required');
        } else {
            title.textContent = 'Create Account';
            subtitle.textContent = 'Start organizing your life today';
            nameGroup.classList.remove('hidden');
            submitBtn.textContent = 'Sign Up';
            toggleText.textContent = "Already have an account?";
            toggleLink.textContent = 'Log in';
            document.getElementById('name').setAttribute('required', 'true');
        }
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        submitBtn.disabled = true;
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Please wait...';
        msgContainer.className = 'hidden';

        const formData = new FormData(form);
        const endpoint = isLogin ? 'auth/login.php' : 'auth/signup.php';

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                body: formData
            });
            const data = await response.json();

            if (data.status === 'success') {
                showMessage(data.message, 'success');
                setTimeout(() => {
                    window.location.href = 'dashboard.php';
                }, 1000);
            } else {
                showMessage(data.message, 'error');
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        } catch (err) {
            showMessage("Network error. Please try again.", 'error');
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    });

    function showMessage(msg, type) {
        msgContainer.textContent = msg;
        msgContainer.className = `message alert-${type}`;
    }
});
