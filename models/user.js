const mongoose =require('mongoose');
const pluginModule= require('passport-local-mongoose');
const passportLocalMongoose = pluginModule.default || pluginModule;

const userSchema = new mongoose.Schema(
    {
        fullName:{
            type:String,
            required:[true,'Full name is required.'],
            trim:true,
            maxlength:[80,'Full name must be 80 characters or fewer.']
        },
        email:{
            type:String,
            required:[true,'Email is required.'],
            trim:true,
            lowercase:true,
            maxlength:[254,'Email is too long.'],
            match:[/^[^\s@]+@[^\s@]+\.[^\s@]+$/,'Enter a valid email address.']
        }
    },
        {
            timestamps: true,
            collection:'users'
        }  
    );
// uses email to log in 
// the plugin stores a password hash and salt, not the actual password.
userSchema.plugin(passportLocalMongoose,{
    usernameField: 'email',
    usernameLowerCase: true,
    usernameUnique: true,
    iterations: 210000,
    digestAlgorithm: 'sha512'
});
module.exports=mongoose.model('User', userSchema);