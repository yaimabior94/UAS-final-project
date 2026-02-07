export class AuthController {
    constructor(registerUserUseCase, loginUserUseCase) {
        this.registerUserUseCase = registerUserUseCase;
        this.loginUserUseCase = loginUserUseCase;
    }

    async register(req, res) {
        try {
            const { username, password, role } = req.body;
            const result = await this.registerUserUseCase.execute({ username, password, role });
            res.status(201).json({ message: 'User registered successfully', user: { id: result.id, username: result.username } });
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    async login(req, res) {
        try {
            const { username, password } = req.body;
            const result = await this.loginUserUseCase.execute({ username, password });
            // result is expected to have token and user
            res.json(result);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }
}
