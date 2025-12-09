
export const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'SocialGraph API',
            version: '1.0.0',
            description: 'API da rede social SocialGraph - Trabalho Final BD2',
            contact: {
                name: 'SocialGraph Team',
            },
        },
        servers: [
            {
                url: 'http://localhost:3000',
                description: 'Servidor de desenvolvimento',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
            schemas: {
                UserProfile: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        username: { type: 'string' },
                        email: { type: 'string' },
                        bio: { type: 'string', nullable: true },
                        avatar: { type: 'string', nullable: true },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' },
                        stats: {
                            type: 'object',
                            properties: {
                                followersCount: { type: 'number' },
                                followingCount: { type: 'number' },
                                postsCount: { type: 'number' },
                            },
                        },
                    },
                },
                ApiResponse: {
                    type: 'object',
                    properties: {
                        data: { type: 'object' },
                        isSuccess: { type: 'boolean', example: true },
                    },
                },
                ApiError: {
                    type: 'object',
                    properties: {
                        errors: {
                            type: 'array',
                            items: { type: 'string' },
                        },
                        isSuccess: { type: 'boolean', example: false },
                    },
                },
                PostWithAuthor: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        content: { type: 'string' },
                        imageUrl: { type: 'string', nullable: true },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' },
                        author: {
                            type: 'object',
                            properties: {
                                id: { type: 'string' },
                                username: { type: 'string' },
                                avatar: { type: 'string', nullable: true },
                            },
                        },
                        likesCount: { type: 'number' },
                        commentsCount: { type: 'number' },
                        hasLiked: { type: 'boolean' },
                    },
                },
            },
        },
        tags: [
            { name: 'Auth', description: 'Endpoints de autenticação' },
            { name: 'Users', description: 'Endpoints de usuários' },
            { name: 'Posts', description: 'Endpoints de posts' },
            { name: 'Feed', description: 'Endpoints de feed' },
            { name: 'Relationships', description: 'Endpoints de relacionamentos' },
        ],
    },
    apis: ['./src/app/api/**/*.ts'], // Caminho para os arquivos com anotações
}

